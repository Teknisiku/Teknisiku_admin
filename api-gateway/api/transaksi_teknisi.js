const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const { sendNotification } = require("./notifikasi");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// Helper to get transaction details
async function getTransactionDetail(id_transaksi) {
    const { data, error } = await supabaseAdmin
        .from("transaksi")
        .select(`
            *,
            pengguna:id_user (id_user, nama, no_telp, email, gambar_profile),
            cabang:id_cabang (id_cabang, id_toko, nama_cabang, alamat_lengkap, no_telp_cabang, koordinat_gps),
            teknisi:id_teknisi (
                id_teknisi,
                id_user,
                id_cabang,
                pengguna:id_user (id_user, nama, gambar_profile, no_telp),
                cabang:id_cabang (id_cabang, nama_cabang, alamat_lengkap, no_telp_cabang)
            ),
            perangkat:id_perangkat (*),
            layanan_servis (*, katalog_jasa (*)),
            detail_transaksi (*, katalog_produk (*)),
            gambar_konsultasi (*)
        `)
        .eq("id_transaksi", id_transaksi)
        .single();
    
    if (error) throw error;
    return data;
}

// [GET] Detail Transaksi untuk Teknisi
router.get("/:id", async (req, res) => {
    try {
        const data = await getTransactionDetail(req.params.id);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] Ambil Transaksi (Assign Teknisi)
router.post("/:id/ambil", async (req, res) => {
    try {
        const { id } = req.params;
        const { id_teknisi } = req.body;

        const trx = await getTransactionDetail(id);
        if (trx.status_servis !== "menunggu") {
            return res.status(400).json({ message: "Hanya bisa mengambil pesanan dengan status menunggu" });
        }

        // Ambil info teknisi untuk validasi cabang dan notifikasi
        const { data: profileTeknisi, error: errTeknisi } = await supabaseAdmin
            .from("teknisi")
            .select("id_cabang, pengguna (nama)")
            .eq("id_teknisi", id_teknisi)
            .single();

        if (errTeknisi || !profileTeknisi) {
            return res.status(400).json({ message: "Data teknisi tidak ditemukan" });
        }

        // Validasi: Apakah cabang teknisi sesuai dengan cabang transaksi?
        if (trx.id_cabang !== profileTeknisi.id_cabang) {
            return res.status(403).json({ message: "Akses Ditolak: Pesanan ini untuk cabang lain." });
        }

        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update({ id_teknisi: id_teknisi })
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;

        const namaTeknisi = profileTeknisi?.pengguna?.nama || "Teknisi";

        // Kirim Notifikasi ke User (Pemilik Transaksi)
        await sendNotification({
            id_user: trx.id_user,
            title: "Pesanan Diambil",
            body: `Pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}) telah diambil oleh ${namaTeknisi}.`,
            type: "transaksi",
            relation_id: id
        });

        res.status(200).json({ message: "Pesanan berhasil diambil", data });
    } catch (error) {
        console.error("Error Ambil Pesanan:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [POST] Lepas Transaksi (Unassign Teknisi)
router.post("/:id/lepas", async (req, res) => {
    try {
        const { id } = req.params;

        const trx = await getTransactionDetail(id);
        if (trx.status_servis !== "menunggu") {
            return res.status(400).json({ message: "Hanya bisa keluar dari pesanan dengan status menunggu" });
        }

        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update({ id_teknisi: null })
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;

        // Kirim Notifikasi ke User
        await sendNotification({
            id_user: trx.id_user,
            title: "Teknisi Melepas Pesanan",
            body: `Teknisi telah melepas pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}). Pesanan Anda akan kembali menunggu teknisi lain.`,
            type: "transaksi",
            relation_id: id
        });

        res.status(200).json({ message: "Berhasil keluar dari pesanan", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] Batalkan Transaksi
router.post("/:id/batalkan", async (req, res) => {
    try {
        const { id } = req.params;

        const trx = await getTransactionDetail(id);
        // Accept cancellation when status is 'menunggu' or 'menunggu verifikasi' as well
        if (trx.status_servis !== "menunggu" && trx.status_servis !== "menunggu verifikasi") {
            return res.status(400).json({ message: "Hanya bisa membatalkan pesanan dengan status menunggu atau menunggu verifikasi" });
        }

        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update({ status_servis: "dibatalkan" })
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;

        // Sync status perangkat: Dibatalkan -> normal
        const { error: deviceError } = await supabaseAdmin
            .from("perangkat")
            .update({ status: "normal" })
            .eq("id_perangkat", trx.id_perangkat);

        if (deviceError) {
            console.error("Gagal sinkron status perangkat saat batalkan:", deviceError.message);
            // rollback transaksi status if device update failed
            await supabaseAdmin
                .from("transaksi")
                .update({ status_servis: trx.status_servis })
                .eq("id_transaksi", id);

            return res.status(500).json({
                message: "Gagal mereset status perangkat setelah pembatalan. Transaksi dikembalikan ke status semula.",
                error: deviceError.message,
            });
        }

        // Kirim Notifikasi ke User
        await sendNotification({
            id_user: trx.id_user,
            title: "Pesanan Dibatalkan",
            body: `Pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}) telah dibatalkan.`,
            type: "transaksi",
            relation_id: id
        });

        res.status(200).json({ message: "Pesanan berhasil dibatalkan", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] Lanjutkan ke Step Berikutnya
router.post("/:id/lanjutkan", async (req, res) => {
    try {
        const { id } = req.params;
        const trx = await getTransactionDetail(id);

        let nextStatus = "";
        let deviceStatus = "";

        switch (trx.status_servis) {
            case "menunggu":
                nextStatus = "menunggu verifikasi";
                deviceStatus = "menunggu"; // Draft & Verif -> menunggu
                break;
            case "menunggu verifikasi":
                nextStatus = "dalam antrian";
                deviceStatus = "dalam antrian"; // Antri -> dalam antrian
                break;
            case "dalam antrian":
                nextStatus = "dikerjakan";
                deviceStatus = "dikerjakan"; // Proses -> dikerjakan
                break;
            case "verifikasi_perubahan":
                nextStatus = "dikerjakan";
                deviceStatus = "dikerjakan"; // Tetap dikerjakan
                break;
            case "dikerjakan":
                nextStatus = "menunggu pembayaran";
                deviceStatus = "selesai"; // Bayar -> selesai
                break;
            case "menunggu pembayaran":
                nextStatus = "selesai";
                deviceStatus = "normal"; // Selesai -> normal
                break;
            default:
                return res.status(400).json({ message: "Tidak bisa melanjutkan dari status " + trx.status_servis });
        }

        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update({ status_servis: nextStatus })
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;

        // JIKA DISI SETUJUI / ACC (Transisi ke dalam antrian atau dikerjakan)
        if (
            (trx.status_servis === "menunggu verifikasi" && nextStatus === "dalam antrian") ||
            (trx.status_servis === "verifikasi_perubahan" && nextStatus === "dikerjakan")
        ) {
            // Ubah is_verify menjadi true
            await supabaseAdmin.from("layanan_servis").update({ is_verify: true }).eq("id_transaksi", id).eq("is_verify", false);
            await supabaseAdmin.from("detail_transaksi").update({ is_verify: true }).eq("id_transaksi", id).eq("is_verify", false);
            
            // Rekalkulasi total bayar agar termasuk yang baru disetujui
            const { data: jasaList } = await supabaseAdmin.from("layanan_servis").select("harga_jasa").eq("id_transaksi", id).eq("is_verify", true);
            const { data: produkList } = await supabaseAdmin.from("detail_transaksi").select("harga_produk, jumlah").eq("id_transaksi", id).eq("is_verify", true);
            
            let totalDetail = 0;
            if (jasaList) jasaList.forEach(item => totalDetail += Number(item.harga_jasa));
            if (produkList) produkList.forEach(item => totalDetail += Number(item.harga_produk) * Number(item.jumlah));
            
            let feeAntrian = 0;
            const idToko = trx.cabang?.id_toko;
            if (idToko) {
                const { data: settings } = await supabaseAdmin.from("tipe_antrian_toko").select("*").eq("id_toko", idToko).single();
                if (settings) {
                    feeAntrian = trx.tipe_antrian === "express" ? Number(settings.harga_express) : Number(settings.harga_regular);
                } else if (trx.tipe_antrian === "express") {
                    feeAntrian = 25000;
                }
            } else if (trx.tipe_antrian === "express") {
                feeAntrian = 25000;
            }

            const newTotal = totalDetail + feeAntrian;
            await supabaseAdmin.from("transaksi").update({ total_bayar: newTotal }).eq("id_transaksi", id);
            data.total_bayar = newTotal;

            // Notifikasi ke teknisi jika disetujui
            const teknisiUserId = trx.teknisi?.id_user;
            if (teknisiUserId) {
                await sendNotification({
                    id_user: teknisiUserId,
                    title: "Perubahan Disetujui",
                    body: `Pelanggan telah menyetujui penawaran perubahan biaya untuk ${trx.perangkat?.nama || 'Perangkat'}. Silakan lanjutkan pengerjaan.`,
                    type: "transaksi",
                    relation_id: id
                });
            }
        }

        // Sync status perangkat
        await supabaseAdmin
            .from("perangkat")
            .update({ status: deviceStatus })
            .eq("id_perangkat", trx.id_perangkat);

        // Mapping Title & Body Notifikasi
        const statusMap = {
            "dalam antrian": {
                title: "Pesanan Dalam Antrian",
                body: `Pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}) sekarang dalam antrian.`
            },
            "dikerjakan": {
                title: "Pesanan Dikerjakan",
                body: `Teknisi sedang mengerjakan pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}).`
            },

            "menunggu pembayaran": {
                title: "Pengerjaan Selesai",
                body: `Pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}) telah selesai diperbaiki! Silakan lakukan pembayaran.`
            },
            "selesai": {
                title: "Pesanan Selesai",
                body: `Terima kasih! Pesanan Anda (${trx.perangkat?.nama || 'Perangkat'}) telah selesai.`
            }
        };

        const notifContent = statusMap[nextStatus];
        if (notifContent) {
            await sendNotification({
                id_user: trx.id_user,
                title: notifContent.title,
                body: notifContent.body,
                type: "transaksi",
                relation_id: id
            });
        }

        // Jika berasal dari verifikasi_perubahan → dikerjakan, beri tahu teknisi
        if (trx.status_servis === "verifikasi_perubahan" && nextStatus === "dikerjakan") {
            const teknisiUserId = trx.teknisi?.id_user;
            if (teknisiUserId) {
                await sendNotification({
                    id_user: teknisiUserId,
                    title: "Perubahan Disetujui",
                    body: `Pengguna telah menyetujui perubahan biaya untuk ${trx.perangkat?.nama || 'Perangkat'}. Silakan lanjutkan pengerjaan.`,
                    type: "transaksi",
                    relation_id: id
                });
            }
        }

        res.status(200).json({ message: `Status berhasil diupdate ke ${nextStatus}`, data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] Simpan Perubahan Pesanan (Tambah Jasa/Produk)
router.post("/:id/simpan", async (req, res) => {
    try {
        const { id } = req.params;
        const { layanan_servis, detail_transaksi } = req.body;

        const trx = await getTransactionDetail(id);
        
        // Cek apakah status mengizinkan perubahan
        if (trx.status_servis !== "menunggu" && trx.status_servis !== "menunggu verifikasi" && trx.status_servis !== "dikerjakan") {
            return res.status(400).json({ message: "Tidak dapat mengubah pesanan pada status " + trx.status_servis });
        }

        // 1. Hapus layanan_servis dan detail_transaksi lama untuk transaksi ini
        // Atau bisa juga update, tapi untuk kemudahan "simpan" (reset & insert) sering digunakan
        // Namun lebih baik bijak: Hapus yang tidak ada di list baru? 
        // User bilang "menambahkan", jadi mungkin kita asumsikan ini bulk sync
        
        // 1. Ambil existing data
        const { data: existingLayanan } = await supabaseAdmin.from("layanan_servis").select("id_katalog_jasa, harga_jasa, is_verify").eq("id_transaksi", id);
        const { data: existingProduk } = await supabaseAdmin.from("detail_transaksi").select("id_katalog_produk, harga_produk, jumlah, is_verify").eq("id_transaksi", id);

        // Hapus existing
        await supabaseAdmin.from("layanan_servis").delete().eq("id_transaksi", id);
        await supabaseAdmin.from("detail_transaksi").delete().eq("id_transaksi", id);

        let adaYangFalse = false;

        // 2. Insert Layanan Servis Baru
        let preparedLayanan = [];
        if (layanan_servis && layanan_servis.length > 0) {
            preparedLayanan = layanan_servis.map(item => {
                const existing = (existingLayanan || []).find(e => e.id_katalog_jasa === item.id_katalog_jasa);
                let is_verify = false;
                if (existing && existing.is_verify === true && Number(existing.harga_jasa) === Number(item.harga_jasa)) {
                    is_verify = true;
                } else {
                    adaYangFalse = true;
                }
                return {
                    id_transaksi: id,
                    id_katalog_jasa: item.id_katalog_jasa,
                    harga_jasa: item.harga_jasa,
                    is_verify: is_verify
                };
            });
            const { error: errL } = await supabaseAdmin.from("layanan_servis").insert(preparedLayanan);
            if (errL) throw errL;
        }

        // 3. Insert Detail Transaksi (Produk) Baru
        let preparedProduk = [];
        if (detail_transaksi && detail_transaksi.length > 0) {
            preparedProduk = detail_transaksi.map(item => {
                const existing = (existingProduk || []).find(e => e.id_katalog_produk === item.id_katalog_produk);
                let is_verify = false;
                if (existing && existing.is_verify === true && 
                    Number(existing.harga_produk) === Number(item.harga_produk) && 
                    Number(existing.jumlah) === Number(item.jumlah)) {
                    is_verify = true;
                } else {
                    adaYangFalse = true;
                }
                return {
                    id_transaksi: id,
                    id_katalog_produk: item.id_katalog_produk,
                    harga_produk: item.harga_produk,
                    jumlah: item.jumlah,
                    is_verify: is_verify
                };
            });
            const { error: errP } = await supabaseAdmin.from("detail_transaksi").insert(preparedProduk);
            if (errP) throw errP;
        }

        // 4. Hitung Total Bayar Baru (HANYA MENGHITUNG YANG TRUE)
        let total = 0;
        if (preparedLayanan.length > 0) {
            preparedLayanan.forEach(item => {
                if (item.is_verify) total += Number(item.harga_jasa);
            });
        }
        if (preparedProduk.length > 0) {
            preparedProduk.forEach(item => {
                if (item.is_verify) total += (Number(item.harga_produk) * Number(item.jumlah));
            });
        }

        // TAMBAHKAN BIAYA ANTRIAN TOKO
        const idToko = trx.cabang?.id_toko;
        if (idToko) {
            const { data: settings } = await supabaseAdmin
                .from("tipe_antrian_toko")
                .select("*")
                .eq("id_toko", idToko)
                .single();
            
            if (settings) {
                const isExpress = trx.tipe_antrian === "express";
                total += Number(isExpress ? settings.harga_express : settings.harga_regular);
            } else if (trx.tipe_antrian === "express") {
                total += 25000; // Default fallback
            }
        }

        const { data: updatedTrx, error: errTrx } = await supabaseAdmin
            .from("transaksi")
            .update({ total_bayar: total })
            .eq("id_transaksi", id)
            .select()
            .single();

        if (errTrx) throw errTrx;

        // CEK: Jika status sedang "dikerjakan" dan ada penawaran baru (adaYangFalse), ubah ke "verifikasi_perubahan"
        // Teknisi mengubah item saat pengerjaan → perlu persetujuan pengguna
        if (trx.status_servis === "dikerjakan" && adaYangFalse) {
            const { data: verifTrx, error: verifError } = await supabaseAdmin
                .from("transaksi")
                .update({ status_servis: "verifikasi_perubahan" })
                .eq("id_transaksi", id)
                .select()
                .single();

            if (verifError) throw verifError;

            // Kirim Notifikasi ke User (Minta Persetujuan)
            await sendNotification({
                id_user: trx.id_user,
                title: "Perubahan Biaya Perlu Disetujui",
                body: `Teknisi mengubah rincian biaya untuk ${trx.perangkat?.nama || 'Perangkat'}. Silakan periksa dan setujui perubahan.`,
                type: "transaksi",
                relation_id: id
            });

            res.status(200).json({ message: "Perubahan disimpan, menunggu persetujuan pengguna", data: verifTrx });
        } else {
            // Kirim Notifikasi ke User (Invoice Diperbarui)
            await sendNotification({
                id_user: trx.id_user,
                title: "Invoice Diperbarui",
                body: `Teknisi telah memperbarui detail biaya untuk pesanan ${trx.perangkat?.nama || 'Perangkat'}. Silakan cek kembali.`,
                type: "transaksi",
                relation_id: id
            });

            res.status(200).json({ message: "Pesanan berhasil disimpan", data: updatedTrx });
        }
    } catch (error) {
        console.error("Error Simpan Pesanan:", error.message);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
