const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");
const { sendNotification } = require("./notifikasi");
// Pastikan .env dimuat sebelum createClient
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // Batasi maksimal 2MB
});

// ── MIDDLEWARE: PROTEKSI KHUSUS ADMIN ────────────────────────────────────────
const isAdmin = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        // Cek role di tabel pengguna
        const { data: pengguna, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        if (dbError || !pengguna || pengguna.role !== "admin") {
            return res.status(403).json({ message: "Akses ditolak! Khusus Admin." });
        }

        req.adminUser = user; // Simpan data admin ke request jika dibutuhkan
        next();
    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error pada pengecekan autentikasi" });
    }
};

/**
 * @post /api/teknisi/apply
 * @summary Pendaftaran teknisi dengan upload dokumen (Wajib: Ijazah, KTP, Sertifikat)
 */
router.post(
    "/apply",
    upload.fields([
        { name: "ijazah", maxCount: 1 },
        { name: "ktp", maxCount: 1 },
        { name: "sertifikat", maxCount: 1 },
    ]),
    async (req, res) => {
        try {
            const token = req.headers.authorization?.split(" ")[1];
            if (!token)
                return res.status(401).json({ message: "Unauthenticated" });

            // Verifikasi User
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser(token);
            if (authError || !user)
                return res.status(401).json({ message: "Token Invalid" });

            const { id_cabang, deskripsi } = req.body;

            // 1. Validasi: Sekarang sertifikat juga wajib sesuai request terakhirmu di Laravel
            if (
                !req.files["ijazah"] ||
                !req.files["ktp"] ||
                !req.files["sertifikat"]
            ) {
                return res.status(400).json({
                    message: "Ijazah, KTP, dan Sertifikat wajib diunggah",
                });
            }

            // 1.5. Validasi Transaksi Aktif (Mencegah user daftar saat masih ada pesanan berjalan)
            const { data: activeTrx, error: trxError } = await supabaseAdmin
                .from("transaksi")
                .select("id_transaksi")
                .eq("id_user", user.id)
                .not("status_servis", "in", '("selesai","dibatalkan","ditolak")')
                .limit(1);
            
            // 1.6. Validasi Perangkat Aktif
            const { data: activeDevice, error: devError } = await supabaseAdmin
                .from("perangkat")
                .select("id_perangkat")
                .eq("id_user", user.id)
                .not("status", "in", '("normal","selesai","dibatalkan")')
                .limit(1);

            if (trxError) throw trxError;
            if (devError) throw devError;

            if ((activeTrx && activeTrx.length > 0) || (activeDevice && activeDevice.length > 0)) {
                return res.status(400).json({
                    message: "Akses ditolak. Pastikan Anda tidak memiliki pesanan (invoice) atau perangkat yang belum selesai diservis!",
                });
            }

            // Helper Upload menggunakan supabaseAdmin agar bypass RLS storage jika perlu
            const uploadFile = async (file, folderName) => {
                const fileExt = file.originalname.split(".").pop();
                const fileName = `${user.id}-${Date.now()}.${fileExt}`;
                const filePath = `dokumen/${folderName}/${fileName}`;

                const { error: upError } = await supabaseAdmin.storage
                    .from("teknisiku_storage")
                    .upload(filePath, file.buffer, {
                        contentType: file.mimetype,
                        upsert: true,
                    });

                if (upError) throw upError;

                const {
                    data: { publicUrl },
                } = supabaseAdmin.storage
                    .from("teknisiku_storage")
                    .getPublicUrl(filePath);

                return publicUrl;
            };

            console.log(
                "[LOG] Memulai upload dokumen teknisi oleh:",
                user.email,
            );

            // 2. Proses Upload Parallel
            const [urlIjazah, urlKtp, urlSertifikat] = await Promise.all([
                uploadFile(req.files["ijazah"][0], "teknisi_ijazah"),
                uploadFile(req.files["ktp"][0], "teknisi_ktp"),
                uploadFile(req.files["sertifikat"][0], "teknisi_sertifikat"),
            ]);

            // 3. Simpan data ke tabel teknisi (Gunakan Admin untuk bypass RLS insert)
            const { error: techError } = await supabaseAdmin
                .from("teknisi")
                .insert({
                    id_user: user.id,
                    id_cabang,
                    deskripsi,
                    ijazah: urlIjazah,
                    ktp: urlKtp,
                    sertifikat: urlSertifikat,
                    status_aktif: null,
                });

            if (techError) {
                console.error("[DB ERROR] Tabel Teknisi:", techError.message);
                throw techError;
            }

            res.status(201).json({
                message:
                    "Pendaftaran berhasil! Pengajuan teknisi sedang diproses.",
                dokumen: {
                    ijazah: urlIjazah,
                    ktp: urlKtp,
                    sertifikat: urlSertifikat,
                },
            });
        } catch (error) {
            console.error("Apply Error:", error.message);
            res.status(500).json({
                message: "Terjadi kesalahan: " + error.message,
            });
        }
    },
);

// ── ROUTE BARU: GET DETAIL TEKNISI BERDASARKAN ID USER (UNTUK ADMIN) ─────────
// URL: GET /api/teknisi/user/:userId
// ─────────────────────────────────────────────────────────────────────────────
router.get("/user/:userId", isAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        console.log(`[Express] Admin mengambil detail data teknisi untuk id_user: ${userId}`);

        // 1. Ambil data utama dari tabel 'teknisi' + relasi ke 'pengguna' & 'cabang'
        const { data: teknisiData, error: techError } = await supabaseAdmin
            .from("teknisi")
            .select(`
                id_teknisi,
                deskripsi,
                ijazah,
                sertifikat,
                ktp,
                id_user,
                pengguna (
                    nama,
                    email,
                    no_telp,
                    gambar_profile,
                    is_verified,
                    role
                ),
                cabang (
                    id_cabang,
                    nama_cabang,
                    alamat_lengkap,
                    no_telp_cabang
                )
            `)
            .eq("id_user", userId)
            .maybeSingle();

        if (techError) throw techError;

        // 2. Jika data di tabel teknisi tidak ada, tapi dia berstatus user biasa
        if (!teknisiData) {
            return res.status(404).json({ message: "User ini belum terdaftar atau tidak memiliki profile teknisi." });
        }

        // 3. Bangun struktur objek datar (Flatten) agar serasi dengan kebutuhan frontend React kamu
        const responseData = {
            id_teknisi: teknisiData.id_teknisi,
            id_user: teknisiData.id_user,
            deskripsi: teknisiData.deskripsi,
            ijazah: teknisiData.ijazah,
            sertifikat: teknisiData.sertifikat,
            ktp: teknisiData.ktp,

            // Menyalin properti dari relasi objek pengguna ke level atas
            nama: teknisiData.pengguna?.nama || "-",
            email: teknisiData.pengguna?.email || "-",
            no_telp: teknisiData.pengguna?.no_telp || "-",
            gambar_profile: teknisiData.pengguna?.gambar_profile || null,
            is_verified: teknisiData.pengguna?.is_verified || false,
            role: teknisiData.pengguna?.role || "teknisi",

            // Menjaga objek cabang tetap utuh sesuai bacaan objek di React
            cabang: teknisiData.cabang || null
        };

        return res.status(200).json(responseData);
    } catch (error) {
        console.error("[Express Error Get Detail Teknisi]:", error.message);
        return res.status(500).json({ message: "Gagal memuat detail teknisi: " + error.message });
    }
});

// [GET] List Semua Teknisi
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin.from("teknisi").select(`
                id_teknisi,
                id_cabang,
                deskripsi,
                ijazah,
                sertifikat,
                ktp,
                status_aktif,
                created_at,
                pengguna (
                    nama,
                    email,
                    no_telp,
                    gambar_profile
                ),
                cabang (
                    nama_cabang,
                    alamat_lengkap
                )
            `);

        if (error) throw error;
        return res.status(200).json(data || []);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// ROUTE: Ambil SPESIFIK Teknisi berdasarkan ID TEKNISI
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin
            .from("teknisi")
            .select(`
                *,
                pengguna (nama, email, no_telp, gambar_profile),
                cabang (nama_cabang, alamat_lengkap)
            `)
            .eq("id_teknisi", id)
            .single();

        if (error) throw error;
        if (!data)
            return res.status(404).json({ message: "Teknisi tidak ditemukan" });

        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

router.patch("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { id_cabang, deskripsi, status_aktif } = req.body;

        const updateData = {};
        if (id_cabang) updateData.id_cabang = id_cabang;
        if (deskripsi) updateData.deskripsi = deskripsi;
        
        // Pastikan status_aktif diperlakukan sebagai boolean
        if (status_aktif !== undefined) {
            updateData.status_aktif = (status_aktif === true || status_aktif === 'true' || status_aktif === 1);
        }

        const { data, error } = await supabaseAdmin
            .from("teknisi")
            .update(updateData)
            .eq("id_teknisi", id)
            .select()
            .single();

        if (error) throw error;
        res.json({ message: "Update berhasil", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [DELETE] Hapus Teknisi & Kembalikan Role ke User
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { data: dataTeknisi, error: findError } = await supabaseAdmin
            .from("teknisi")
            .select("id_user, id_cabang")
            .eq("id_teknisi", id)
            .single();

        if (findError || !dataTeknisi) {
            return res
                .status(404)
                .json({ message: "Data teknisi tidak ditemukan" });
        }

        // Cek owner cabang
        const { data: cabang, error: cabangError } = await supabaseAdmin
            .from("cabang")
            .select("id_owner")
            .eq("id_cabang", dataTeknisi.id_cabang)
            .single();
            
        if (cabangError || !cabang || cabang.id_owner !== user.id) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik cabang ini" });
        }

        const userId = dataTeknisi.id_user;

        const { error: deleteError } = await supabaseAdmin
            .from("teknisi")
            .delete()
            .eq("id_teknisi", id);

        if (deleteError) throw deleteError;

        const { error: roleError } = await supabaseAdmin
            .from("pengguna")
            .update({ role: "user" })
            .eq("id_user", userId);

        if (roleError) throw roleError;

        res.status(200).json({
            message:
                "Berhasil menghapus teknisi. Role pengguna telah dikembalikan menjadi 'user'.",
        });
    } catch (error) {
        console.error("Delete Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});
// ── ROUTE BARU: APPROVE TEKNISI (OLEH OWNER) ──────────────────────────────
router.post("/:id/approve", async (req, res) => {
    try {
        const { id } = req.params;
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        // 1. Dapatkan id_user dari teknisi
        const { data: dataTeknisi, error: findError } = await supabaseAdmin
            .from("teknisi")
            .select("id_user, id_cabang")
            .eq("id_teknisi", id)
            .single();

        if (findError || !dataTeknisi) {
            return res.status(404).json({ message: "Data teknisi tidak ditemukan" });
        }

        // Cek owner cabang
        const { data: cabang, error: cabangError } = await supabaseAdmin
            .from("cabang")
            .select("id_owner")
            .eq("id_cabang", dataTeknisi.id_cabang)
            .single();
            
        if (cabangError || !cabang || cabang.id_owner !== user.id) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik cabang ini" });
        }

        const userId = dataTeknisi.id_user;

        // 2. Update status_aktif = true
        const { error: updateError } = await supabaseAdmin
            .from("teknisi")
            .update({ status_aktif: true })
            .eq("id_teknisi", id);

        if (updateError) throw updateError;

        // 3. Update role di pengguna = 'teknisi'
        const { error: roleError } = await supabaseAdmin
            .from("pengguna")
            .update({ role: "teknisi" })
            .eq("id_user", userId);

        if (roleError) throw roleError;

        // 4. Kirim notifikasi
        try {
            await sendNotification({
                id_user: userId,
                title: "Pengajuan Teknisi Disetujui",
                body: "Selamat! Pengajuan Anda sebagai teknisi telah disetujui oleh Owner cabang.",
                type: "pengajuan_teknisi_approved",
                relation_id: id
            });
        } catch (notifErr) {
            console.error("Gagal mengirim notifikasi approve teknisi:", notifErr.message);
        }

        res.status(200).json({ message: "Berhasil menyetujui teknisi" });
    } catch (error) {
        console.error("Approve Teknisi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// ── ROUTE BARU: REJECT TEKNISI (OLEH OWNER) ──────────────────────────────
router.post("/:id/reject", async (req, res) => {
    try {
        const { id } = req.params;
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        // 1. Dapatkan id_user dari teknisi
        const { data: dataTeknisi, error: findError } = await supabaseAdmin
            .from("teknisi")
            .select("id_user, id_cabang")
            .eq("id_teknisi", id)
            .single();

        if (findError || !dataTeknisi) {
            return res.status(404).json({ message: "Data teknisi tidak ditemukan" });
        }

        // Cek owner cabang
        const { data: cabang, error: cabangError } = await supabaseAdmin
            .from("cabang")
            .select("id_owner")
            .eq("id_cabang", dataTeknisi.id_cabang)
            .single();
            
        if (cabangError || !cabang || cabang.id_owner !== user.id) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik cabang ini" });
        }

        const userId = dataTeknisi.id_user;

        // 2. Hapus data dari tabel teknisi
        const { error: deleteError } = await supabaseAdmin
            .from("teknisi")
            .delete()
            .eq("id_teknisi", id);

        if (deleteError) throw deleteError;

        // 3. Kirim notifikasi
        try {
            await sendNotification({
                id_user: userId,
                title: "Pengajuan Teknisi Ditolak",
                body: "Maaf, pengajuan Anda sebagai teknisi belum dapat disetujui saat ini.",
                type: "pengajuan_teknisi_rejected",
                relation_id: id
            });
        } catch (notifErr) {
            console.error("Gagal mengirim notifikasi reject teknisi:", notifErr.message);
        }

        res.status(200).json({ message: "Berhasil menolak pengajuan teknisi" });
    } catch (error) {
        console.error("Reject Teknisi Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
