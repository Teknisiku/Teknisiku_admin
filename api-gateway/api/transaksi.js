const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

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
        let query = supabaseAdmin
            .from("transaksi")
            .select(`
                *,
                pengguna:id_user (nama, no_telp),
                cabang:id_cabang (nama_cabang, alamat_lengkap, koordinat_gps),
                teknisi:id_teknisi (
                    pengguna:id_user (nama, gambar_profile),
                    cabang:id_cabang (nama_cabang, alamat_lengkap)
                ),
                perangkat:id_perangkat (
                    nama, 
                    merk, 
                    model, 
                    foto_perangkat
                )
            `)
            .order("created_at", { ascending: false });

        // LOGIKA: Jika bukan Admin, dia hanya boleh lihat transaksinya sendiri
        if (profile.role !== "admin") {
            query = query.eq("id_user", user.id);
        }

        const { data, error } = await query;
        if (error) throw error;

        res.status(200).json(data);
    } catch (error) {
        console.error("Fetch Transaksi Error:", error.message);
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

        // 3. Cari id_teknisi berdasarkan id_user yang login
        const { data: teknisiData, error: teknisiError } = await supabaseAdmin
            .from("teknisi")
            .select("id_teknisi")
            .eq("id_user", user.id)
            .single();

        if (teknisiError || !teknisiData) {
            return res.status(404).json({
                message: "Data teknisi tidak ditemukan.",
            });
        }

        const idTeknisi = teknisiData.id_teknisi;

        // 4. Ambil transaksi milik teknisi ini ATAU yang menunggu tanpa teknisi
        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .select(`
                *,
                pengguna:id_user (nama, no_telp),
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
            `)
            .or(
                `id_teknisi.eq.${idTeknisi},and(status_servis.eq.menunggu,id_teknisi.is.null)`
            )
            .not("status_servis", "in", `("selesai","dibatalkan")`)
            .order("created_at", { ascending: false });

        if (error) throw error;

        res.status(200).json(data);
    } catch (error) {
        console.error("Fetch Transaksi Teknisi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});


// [GET] Detail Transaksi Spesifik
// [GET] Detail Transaksi Spesifik
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin
            .from("transaksi")
            .select(`
                *,
                pengguna:id_user (nama, no_telp),
                cabang:id_cabang (nama_cabang, alamat_lengkap, koordinat_gps),
                teknisi:id_teknisi (
                    pengguna:id_user (nama, gambar_profile),
                    cabang:id_cabang (nama_cabang, alamat_lengkap)
                ),
                perangkat:id_perangkat (
                    nama, 
                    merk, 
                    model, 
                    foto_perangkat
                )
            `)
            .eq("id_transaksi", id)
            .single();

        if (error) throw error;
        if (!data)
            return res.status(404).json({ message: "Transaksi tidak ditemukan" });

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

        const {
            data: { user },
        } = await supabase.auth.getUser(token);
        const {
            id_perangkat,
            id_cabang,
            id_teknisi,
            tipe_antrian,
            total_bayar,
            metode_bayar,
            deskripsi_konsultasi,
        } = req.body;

        // 1. Insert ke tabel transaksi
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
                    total_bayar: total_bayar || 0,
                    metode_bayar: metode_bayar || "cash",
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

        // 2. SINKRONISASI: Jika status_servis ikut diupdate, update juga tabel Perangkat
        if (updateData.status_servis) {
            const { error: deviceError } = await supabaseAdmin
                .from("perangkat")
                .update({ status: updateData.status_servis })
                .eq("id_perangkat", data.id_perangkat); // id_perangkat didapat dari hasil select update tadi

            if (deviceError) {
                console.error(
                    "Gagal sinkron status perangkat:",
                    deviceError.message,
                );
                // Kita tidak throw error di sini agar response transaksi tetap sukses
                // tapi kita beri log untuk debugging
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

        // 1. Ambil id_perangkat terkait sebelum transaksi dihapus
        const { data: trx, error: findError } = await supabaseAdmin
            .from("transaksi")
            .select("id_perangkat")
            .eq("id_transaksi", id)
            .single();

        if (findError || !trx) {
            return res
                .status(404)
                .json({ message: "Transaksi tidak ditemukan" });
        }

        // 2. Hapus Transaksi
        const { error: deleteError } = await supabaseAdmin
            .from("transaksi")
            .delete()
            .eq("id_transaksi", id);

        if (deleteError) throw deleteError;

        // 3. Update status perangkat kembali ke 'Normal'
        // (Asumsi: Jika transaksi dihapus/dibatalkan, perangkat dianggap tidak lagi diservis)
        await supabaseAdmin
            .from("perangkat")
            .update({ status: "Normal" })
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

module.exports = router;
