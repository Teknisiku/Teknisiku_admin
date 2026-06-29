const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");
const { sendNotification } = require("./notifikasi");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// [GET] Public High-Rating Reviews (Untuk Landing Page)
router.get("/public-reviews", async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .select(`
                id_transaksi,
                skor_review,
                komentar_review,
                created_at,
                pengguna:id_user (nama, gambar_profile),
                cabang:id_cabang (nama_cabang, toko:id_toko(nama_toko))
            `)
            .gte("skor_review", 4)
            .not("komentar_review", "is", null)
            .neq("komentar_review", "")
            .order("created_at", { ascending: false })
            .limit(10);

        if (error) throw error;

        res.status(200).json(data);
    } catch (error) {
        console.error("Fetch Public Reviews Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] List Transaksi (Otomatis Filter sesuai Role/User)
router.get("/", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Ambil data user dari token
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        // 2. Ambil role user
        const { data: profile } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        // 3. Bangun Query dengan Join yang lengkap
        // 3. Bangun Query dengan Join yang lengkap
        const { page, limit } = req.query;
        const isPaginated = !!page;

        let query = supabaseAdmin
            .from("transaksi")
            .select(`
                *,
                pengguna:id_user (id_user, nama, no_telp, email),
                cabang:id_cabang (id_cabang, id_toko, nama_cabang, alamat_lengkap, no_telp_cabang, koordinat_gps, toko:id_toko (logo_toko, nama_toko)),
                teknisi:id_teknisi (
                    id_teknisi,
                    id_user,
                    id_cabang,
                    pengguna:id_user (id_user, nama, gambar_profile, no_telp),
                    cabang:id_cabang (id_cabang, nama_cabang, alamat_lengkap, no_telp_cabang)
                ),
                perangkat:id_perangkat (
                    id_perangkat,
                    nama, 
                    merk, 
                    model, 
                    foto_perangkat,
                    status
                )
            `, { count: "exact" });

        // LOGIKA: Jika bukan Admin, dia hanya boleh lihat transaksinya sendiri
        if (profile.role !== "admin") {
            query = query.eq("id_user", user.id);
        }

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const from = (pageNum - 1) * limitNum;
            const to = from + limitNum - 1;
            query = query.range(from, to);
        }

        query = query.order("created_at", { ascending: false });

        const { data, count, error } = await query;
        if (error) throw error;

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const totalPages = Math.ceil(count / limitNum);

            res.status(200).json({
                data: data,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total_items: count,
                    total_pages: totalPages,
                    has_next_page: pageNum < totalPages
                }
            });
        } else {
            res.status(200).json(data);
        }
    } catch (error) {
        console.error("Fetch Transaksi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] List Riwayat Transaksi KHUSUS TEKNISI (Hanya Hitung Selesai)
router.get("/riwayat-teknisi", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { data: profile } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        if (!profile || (profile.role !== "teknisi" && profile.role !== "admin")) {
            return res.status(403).json({ message: "Akses ditolak" });
        }

        const { data: teknisiData, error: teknisiError } = await supabaseAdmin
            .from("teknisi")
            .select("id_teknisi")
            .eq("id_user", user.id)
            .single();

        if (teknisiError || !teknisiData) {
            return res.status(404).json({ message: "Data teknisi tidak ditemukan." });
        }

        const idTeknisi = teknisiData.id_teknisi;

        const { page, limit } = req.query;
        const isPaginated = !!page;

        let query = supabaseAdmin
            .from("transaksi")
            .select("id_transaksi, status_servis", { count: "exact" })
            .eq("id_teknisi", idTeknisi)
            .eq("status_servis", "selesai");

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const from = (pageNum - 1) * limitNum;
            const to = from + limitNum - 1;
            query = query.range(from, to);
        }

        query = query.order("created_at", { ascending: false });

        const { data, count, error } = await query;

        if (error) throw error;
        
        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const totalPages = Math.ceil(count / limitNum);

            res.status(200).json({
                data: data,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total_items: count,
                    total_pages: totalPages,
                    has_next_page: pageNum < totalPages
                }
            });
        } else {
            res.status(200).json(data);
        }
    } catch (error) {
        console.error("Fetch Riwayat Teknisi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] List Transaksi KHUSUS TEKNISI
router.get("/untuk-teknisi", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Verifikasi token
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        // 2. Cek role
        const { data: profile } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        if (!profile || (profile.role !== "teknisi" && profile.role !== "admin")) {
            return res.status(403).json({ message: "Akses ditolak" });
        }

        // 3. Cari id_teknisi dan id_cabang berdasarkan id_user yang login
        const { data: teknisiData, error: teknisiError } = await supabaseAdmin
            .from("teknisi")
            .select("id_teknisi, id_cabang")
            .eq("id_user", user.id)
            .single();

        if (teknisiError || !teknisiData) {
            return res.status(404).json({
                message: "Data teknisi tidak ditemukan.",
            });
        }

        const idTeknisi = teknisiData.id_teknisi;
        const idCabang = teknisiData.id_cabang;

        // 4. Ambil transaksi milik teknisi ini ATAU yang menunggu tanpa teknisi (di cabang yang sama)
        const { page, limit } = req.query;
        const isPaginated = !!page;

        let orCondition = `id_teknisi.eq.${idTeknisi}`;
        if (idCabang) {
            orCondition += `,and(status_servis.eq.menunggu,id_teknisi.is.null,id_cabang.eq.${idCabang})`;
        } else {
            orCondition += `,and(status_servis.eq.menunggu,id_teknisi.is.null)`;
        }

        let query = supabaseAdmin
            .from("transaksi")
            .select(`
                *,
                pengguna:id_user (nama, no_telp, gambar_profile),
                cabang:id_cabang (nama_cabang, alamat_lengkap, koordinat_gps),
                teknisi:id_teknisi (
                    id_teknisi,
                    pengguna:id_user (nama, gambar_profile),
                    cabang:id_cabang (nama_cabang, alamat_lengkap)
                ),
                perangkat:id_perangkat (
                    nama,
                    merk,
                    model,
                    foto_perangkat
                )
            `, { count: "exact" })
            .or(orCondition)
            .not("status_servis", "in", `("selesai","dibatalkan")`);

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const from = (pageNum - 1) * limitNum;
            const to = from + limitNum - 1;
            query = query.range(from, to);
        }

        query = query.order("created_at", { ascending: false });

        const { data, count, error } = await query;

        if (error) throw error;

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const totalPages = Math.ceil(count / limitNum);

            res.status(200).json({
                data: data,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total_items: count,
                    total_pages: totalPages,
                    has_next_page: pageNum < totalPages
                }
            });
        } else {
            res.status(200).json(data);
        }
    } catch (error) {
        console.error("Fetch Transaksi Teknisi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});


// [GET] Detail Transaksi Spesifik
router.get("/:id", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { data: profile } = await supabaseAdmin.from("pengguna").select("role").eq("id_user", user.id).single();

        const { id } = req.params;
        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .select(`
                *,
                pengguna:id_user (id_user, nama, no_telp, email),
                cabang:id_cabang (id_cabang, id_toko, nama_cabang, alamat_lengkap, no_telp_cabang, koordinat_gps, toko:id_toko (logo_toko, nama_toko)),
                teknisi:id_teknisi (
                    id_teknisi,
                    id_user,
                    id_cabang,
                    pengguna:id_user (id_user, nama, gambar_profile, no_telp),
                    cabang:id_cabang (id_cabang, nama_cabang, alamat_lengkap, no_telp_cabang)
                ),
                perangkat:id_perangkat (
                    id_perangkat,
                    nama, 
                    merk, 
                    model, 
                    foto_perangkat,
                    status
                )
            `)
            .eq("id_transaksi", id)
            .single();

        if (error) throw error;
        if (!data)
            return res.status(404).json({ message: "Transaksi tidak ditemukan" });

        const isBuyer = data.id_user === user.id;
        const isTech = data.teknisi?.id_user === user.id;
        if (!isBuyer && !isTech && profile?.role !== "admin") {
            return res.status(403).json({ message: "Akses ditolak" });
        }

        // AMBIL PENGATURAN ANTRIAN TOKO
        const idToko = data.cabang?.id_toko;
        if (idToko) {
            const { data: antrianSettings } = await supabaseAdmin
                .from("tipe_antrian_toko")
                .select("*")
                .eq("id_toko", idToko)
                .single();
            
            data.antrian_settings = antrianSettings || {
                harga_regular: 0,
                estimasi_regular: "2-4 Hari",
                harga_express: 25000,
                estimasi_express: "< 1 Hari",
                is_express_active: false
            };
        }

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] Buat Transaksi Baru (Booking)
// [POST] Buat Transaksi Baru
router.post("/", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const {
            id_perangkat,
            id_cabang,
            id_teknisi,
            tipe_antrian,
            total_bayar,
            metode_bayar,
            deskripsi_konsultasi,
        } = req.body;

        // 1. Validasi Kriteria Aktif Cabang
        const { data: teknisiList } = await supabaseAdmin.from("teknisi").select("id_teknisi").eq("id_cabang", id_cabang).eq("status_aktif", true).limit(1);
        const hasTeknisiAktif = teknisiList && teknisiList.length > 0;

        const { data: cabangInfo } = await supabaseAdmin.from("cabang").select("id_toko").eq("id_cabang", id_cabang).single();
        
        const { data: jamOp } = await supabaseAdmin.from("jam_operasional").select("toko_id").eq("toko_id", cabangInfo?.id_toko).eq("is_libur", false).limit(1);
        const hasJamOperasional = jamOp && jamOp.length > 0;

        const { data: jasa } = await supabaseAdmin.from("katalog_jasa").select("id_cabang").eq("id_cabang", id_cabang).limit(1);
        const hasJasa = jasa && jasa.length > 0;

        if (!hasTeknisiAktif || !hasJamOperasional || !hasJasa) {
            return res.status(400).json({ message: "Cabang saat ini tidak dapat menerima pesanan karena belum memenuhi syarat aktif." });
        }

        const { data: perangkatInfo } = await supabaseAdmin.from("perangkat").select("status").eq("id_perangkat", id_perangkat).single();
        if (perangkatInfo?.status !== "normal") {
            return res.status(400).json({ message: "Perangkat sedang dalam proses servis lain atau tidak tersedia." });
        }

        // 1. Ambil id_toko dari cabang untuk menentukan harga antrian
        let initialTotal = total_bayar || 0;
        if (cabangInfo?.id_toko) {
            const { data: settings } = await supabaseAdmin
                .from("tipe_antrian_toko")
                .select("*")
                .eq("id_toko", cabangInfo.id_toko)
                .single();
            
            if (settings) {
                const isExpress = tipe_antrian === "express";
                initialTotal += Number(isExpress ? settings.harga_express : settings.harga_regular);
            } else if (tipe_antrian === "express") {
                initialTotal += 25000;
            }
        }

        // 2. Insert ke tabel transaksi
        const { data: newTransaksi, error: insertError } = await supabaseAdmin
            .from("transaksi")
            .insert([
                {
                    id_user: user.id,
                    id_perangkat,
                    id_cabang,
                    id_teknisi: id_teknisi || null, // Allow null for technician assignment
                    tipe_antrian,
                    status_servis: "menunggu", // Status awal transaksi
                    total_bayar: initialTotal,
                    metode_bayar: metode_bayar || null,
                    kode_qr: `QR-${Date.now()}`,
                    deskripsi_konsultasi,
                },
            ])
            .select()
            .single();

        if (insertError) throw insertError;

        // 2. SINKRONISASI: Update status di tabel perangkat menjadi 'menunggu'
        await supabaseAdmin
            .from("perangkat")
            .update({ status: "menunggu" })
            .eq("id_perangkat", id_perangkat);

        res.status(201).json({
            message: "Pesanan berhasil dibuat",
            data: newTransaksi,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [PATCH] Update Transaksi (Dengan Sinkronisasi Status Perangkat)
router.patch("/:id", async (req, res) => {
    try {
        const { id } = req.params; // id_transaksi
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });
        
        const { data: profile } = await supabaseAdmin.from("pengguna").select("role").eq("id_user", user.id).single();

        // 0. Ambil data lama sebelum update (untuk cek transisi status atau id_toko jika diperlukan)
        const { data: oldData } = await supabaseAdmin
            .from("transaksi")
            .select("id_user, status_servis, cabang:id_cabang (id_toko), teknisi:id_teknisi(id_user)")
            .eq("id_transaksi", id)
            .single();
            
        if (!oldData) {
            return res.status(404).json({ message: "Transaksi tidak ditemukan" });
        }

        const isBuyer = user.id === oldData.id_user;
        const isTechOrAdmin = profile?.role === "admin" || profile?.role === "teknisi";

        if (req.body.skor_review !== undefined || req.body.komentar_review !== undefined || req.body.gambar_review !== undefined) {
            if (!isBuyer && profile?.role !== "admin") return res.status(403).json({ message: "Hanya pembeli yang dapat memberikan review" });
        }
        
        if (req.body.status_servis !== undefined) {
            // Exception: Pembeli bisa membatalkan pesanan jika belum ada teknisi yang mengambil (id_teknisi null/menunggu)
            const isBuyerCanceling = isBuyer && req.body.status_servis === "dibatalkan" && (!oldData.teknisi || !oldData.teknisi.id_user);
            
            if (!isTechOrAdmin && !isBuyerCanceling) {
                return res.status(403).json({ message: "Hanya teknisi/admin yang dapat mengubah status servis" });
            }
        }
        
        if (req.body.total_bayar !== undefined) {
            if (!isTechOrAdmin) return res.status(403).json({ message: "Hanya teknisi/admin yang dapat mengubah total bayar" });
        }

        // List field yang BOLEH diubah sesuai permintaanmu
        const allowedFields = [
            "tipe_antrian",
            "status_servis",
            "total_bayar",
            "metode_bayar",
            "kode_qr",
            "skor_review",
            "komentar_review",
            "gambar_review",
            "deskripsi_konsultasi",
            "id_teknisi",
        ];

        // Filter body: Hanya ambil data yang ada di allowedFields
        const updateData = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "Tidak ada data valid yang dikirim untuk diupdate",
            });
        }

        // 1. Eksekusi update pada tabel Transaksi
        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update(updateData)
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;
        if (!data) {
            return res
                .status(404)
                .json({ message: "Transaksi tidak ditemukan" });
        }

        // LOGIKA PENOLAKAN / PEMBATALAN: 
        // Jika user membatalkan ATAU menolak perubahan biaya (status kembali ke dikerjakan dari verifikasi_perubahan)
        let needRecalculate = false;
        if (updateData.tipe_antrian && updateData.tipe_antrian !== data.tipe_antrian) {
            needRecalculate = true;
        }

        if (
            updateData.status_servis === 'dibatalkan' || 
            (updateData.status_servis === 'dikerjakan' && oldData?.status_servis === 'verifikasi_perubahan')
        ) {
            // Hapus semua penawaran yang belum diverifikasi
            await supabaseAdmin.from("layanan_servis").delete().eq("id_transaksi", id).eq("is_verify", false);
            await supabaseAdmin.from("detail_transaksi").delete().eq("id_transaksi", id).eq("is_verify", false);
            needRecalculate = true;
            
            // KASUS PENGGUNA MENOLAK PERUBAHAN
            if (updateData.status_servis === 'dikerjakan' && oldData?.status_servis === 'verifikasi_perubahan') {
                const teknisiUserId = oldData?.teknisi?.id_user;
                if (teknisiUserId) {
                    await sendNotification({
                        id_user: teknisiUserId,
                        title: "Penawaran Ditolak",
                        body: `Pelanggan menolak penawaran perubahan harga untuk ${oldData?.perangkat?.nama || 'Perangkat'}. Status dikembalikan.`,
                        type: "transaksi",
                        relation_id: id
                    });
                }
            }
        }

        // 2. REKALKULASI: Jika tipe_antrian diubah atau penawaran ditolak, hitung ulang total_bayar
        if (needRecalculate) {
            const { data: jasaList } = await supabaseAdmin
                .from("layanan_servis")
                .select("harga_jasa")
                .eq("id_transaksi", id)
                .eq("is_verify", true);

            const { data: produkList } = await supabaseAdmin
                .from("detail_transaksi")
                .select("harga_produk, jumlah")
                .eq("id_transaksi", id)
                .eq("is_verify", true);

            let totalDetail = 0;
            if (jasaList) jasaList.forEach(item => totalDetail += Number(item.harga_jasa));
            if (produkList) produkList.forEach(item => totalDetail += Number(item.harga_produk) * Number(item.jumlah));

            const idToko = oldData?.cabang?.id_toko;
            let feeAntrian = 0;
            if (idToko) {
                const { data: settings } = await supabaseAdmin
                    .from("tipe_antrian_toko")
                    .select("*")
                    .eq("id_toko", idToko)
                    .single();

                if (settings) {
                    const currentTipe = updateData.tipe_antrian || data.tipe_antrian;
                    feeAntrian = currentTipe === "express"
                        ? Number(settings.harga_express)
                        : Number(settings.harga_regular);
                } else if ((updateData.tipe_antrian || data.tipe_antrian) === "express") {
                    feeAntrian = 25000;
                }
            } else if ((updateData.tipe_antrian || data.tipe_antrian) === "express") {
                feeAntrian = 25000;
            }

            const newTotal = totalDetail + feeAntrian;

            const { error: updateTotalError } = await supabaseAdmin
                .from("transaksi")
                .update({ total_bayar: newTotal })
                .eq("id_transaksi", id);

            if (updateTotalError) {
                console.error("Gagal rekalkulasi total_bayar:", updateTotalError.message);
            } else {
                data.total_bayar = newTotal;
            }
        }

        // 3. SINKRONISASI: Jika status_servis ikut diupdate, update juga tabel Perangkat
        if (updateData.status_servis) {
            let deviceStatus = "normal";
            switch (updateData.status_servis) {
                case "menunggu":
                case "menunggu verifikasi":
                    deviceStatus = "menunggu";
                    break;
                case "dalam antrian":
                    deviceStatus = "dalam antrian";
                    break;
                case "dikerjakan":
                case "verifikasi_perubahan":
                    deviceStatus = "dikerjakan";
                    break;
                case "menunggu pembayaran":
                    deviceStatus = "selesai";
                    break;
                case "selesai":
                case "dibatalkan":
                    deviceStatus = "normal";
                    break;
                default:
                    deviceStatus = "normal";
            }

            const { error: deviceError } = await supabaseAdmin
                .from("perangkat")
                .update({ status: deviceStatus })
                .eq("id_perangkat", data.id_perangkat);

            if (deviceError) {
                console.error(
                    "Gagal sinkron status perangkat:",
                    deviceError.message,
                );
                // Propagate device update failure in response so client can react
                return res.status(500).json({
                    message: "Transaksi diperbarui tetapi gagal sinkron status perangkat",
                    error: deviceError.message,
                    data: data,
                });
            }
        }

        res.status(200).json({
            message: "Transaksi & Status Perangkat berhasil diperbarui",
            data: data,
        });
    } catch (error) {
        console.error("Update Transaksi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [DELETE] Hapus Transaksi & Reset Status Perangkat
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params; // id_transaksi
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });
        
        const { data: profile } = await supabaseAdmin.from("pengguna").select("role").eq("id_user", user.id).single();

        // 1. Ambil id_perangkat terkait sebelum transaksi dihapus
        const { data: trx, error: findError } = await supabaseAdmin
            .from("transaksi")
            .select("id_perangkat, id_user")
            .eq("id_transaksi", id)
            .single();

        if (findError || !trx) {
            return res
                .status(404)
                .json({ message: "Transaksi tidak ditemukan" });
        }
        
        if (profile?.role !== "admin" && trx.id_user !== user.id) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik transaksi ini" });
        }

        // 2. Hapus Transaksi
        const { error: deleteError } = await supabaseAdmin
            .from("transaksi")
            .delete()
            .eq("id_transaksi", id);

        if (deleteError) throw deleteError;

        // 3. Update status perangkat kembali ke 'normal'
        // (Asumsi: Jika transaksi dihapus/dibatalkan, perangkat dianggap tidak lagi diservis)
        await supabaseAdmin
            .from("perangkat")
            .update({ status: "normal" })
            .eq("id_perangkat", trx.id_perangkat);

        res.status(200).json({
            message:
                "Transaksi berhasil dihapus dan status perangkat telah direset.",
        });
    } catch (error) {
        console.error("Delete Transaksi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [PATCH] Simpan/Edit Review (dengan batas 3 hari untuk edit)
router.patch("/:id/review", async (req, res) => {
    try {
        const { id } = req.params;
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { skor_review, komentar_review, gambar_review } = req.body;

        const { data: existing, error: findError } = await supabaseAdmin
            .from("transaksi")
            .select("skor_review, updated_at, created_at")
            .eq("id_transaksi", id)
            .single();

        if (findError || !existing) {
            return res.status(404).json({ message: "Transaksi tidak ditemukan" });
        }

        // Bypass batas 3 hari sementara waktu (sampai ada kolom review_created_at di database)
        /*
        if (existing.skor_review != null) {
            const reviewTime = new Date(existing.updated_at || existing.created_at);
            const now = new Date();
            const diffDays = (now - reviewTime) / (1000 * 60 * 60 * 24);
            if (diffDays > 3) {
                return res.status(403).json({
                    message: "Batas waktu edit review telah berakhir (3 hari)",
                });
            }
        }
        */

        const updateData = {};
        if (skor_review !== undefined) updateData.skor_review = skor_review;
        if (komentar_review !== undefined) updateData.komentar_review = komentar_review;
        if (gambar_review !== undefined) updateData.gambar_review = gambar_review;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: "Tidak ada data yang dikirim" });
        }

        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update(updateData)
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({
            message: "Review berhasil disimpan",
            data: data,
        });
    } catch (error) {
        console.error("Update Review Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [DELETE] Hapus Review (dengan batas 3 hari)
router.delete("/:id/review", async (req, res) => {
    try {
        const { id } = req.params;
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: existing, error: findError } = await supabaseAdmin
            .from("transaksi")
            .select("skor_review, updated_at, created_at")
            .eq("id_transaksi", id)
            .single();

        if (findError || !existing) {
            return res.status(404).json({ message: "Transaksi tidak ditemukan" });
        }

        if (existing.skor_review == null) {
            return res.status(400).json({ message: "Tidak ada review untuk dihapus" });
        }

        const reviewTime = new Date(existing.updated_at || existing.created_at);
        const now = new Date();
        const diffDays = (now - reviewTime) / (1000 * 60 * 60 * 24);
        if (diffDays > 3) {
            return res.status(403).json({
                message: "Batas waktu hapus review telah berakhir (3 hari)",
            });
        }

        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .update({
                skor_review: null,
                komentar_review: null,
                gambar_review: null,
            })
            .eq("id_transaksi", id)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({
            message: "Review berhasil dihapus",
            data: data,
        });
    } catch (error) {
        console.error("Delete Review Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [POST] Upload Review Gambar
router.post("/:id/upload-review-gambar", upload.single("gambar"), async (req, res) => {
    try {
        const { id } = req.params;
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const file = req.file;
        if (!file) return res.status(400).json({ message: "Tidak ada gambar yang diunggah" });

        const buffer = await sharp(file.buffer)
            .resize(1200, null, { withoutEnlargement: true })
            .jpeg({ quality: 80 })
            .toBuffer();

        const fileName = `${id}-${uuidv4()}.jpg`;
        const filePath = `gambar/review_gambar/${fileName}`;

        const { error: storageError } = await supabaseAdmin.storage
            .from("teknisiku_storage")
            .upload(filePath, buffer, {
                contentType: "image/jpeg",
                upsert: true,
            });

        if (storageError) throw storageError;

        const { data: urlData } = supabaseAdmin.storage
            .from("teknisiku_storage")
            .getPublicUrl(filePath);

        res.status(200).json({
            message: "Gambar review berhasil diunggah",
            url: urlData.publicUrl,
        });
    } catch (error) {
        console.error("Upload Review Gambar Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
