const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");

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

// Middleware untuk cek Admin dengan query ke tabel pengguna
const isAdmin = async (req, res, next) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Token tidak valid" });
        }

        // Ambil role langsung dari tabel public.pengguna (Pakai Admin agar tembus RLS)
        const { data: pengguna, error } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", req.user.id) // id didapat dari middleware auth (JWT)
            .single();

        if (error || !pengguna) {
            console.error("Error fetching role:", error);
            return res
                .status(403)
                .json({ message: "User tidak ditemukan di sistem" });
        }

        console.log("Detected Role from DB:", pengguna.role);

        if (pengguna.role === "admin") {
            next(); // Lanjut jika admin
        } else {
            res.status(403).json({
                message: "Akses ditolak! Khusus Admin.",
                role_anda: pengguna.role,
            });
        }
    } catch (err) {
        res.status(500).json({
            message: "Internal Server Error pada pengecekan role",
        });
    }
};

// ==========================================
// RUTE BARU REVISI: Ambil Perangkat Berdasarkan ID User (Untuk Admin Laravel)
// URL: GET /api/perangkat/user/:userId
// ==========================================
router.get("/user/:userId", isAdmin, async (req, res) => {
    try {
        const { userId } = req.params;

        console.log(`\n[Express] === GET DEVICES BY USER (ADMIN MODE) ===`);
        console.log(`[Express] Target User ID: ${userId}`);

        // 1. Ambil data perangkat (Gunakan supabaseAdmin agar tembus RLS)
        const { data: devices, error: deviceError } = await supabaseAdmin
            .from("perangkat")
            .select("*")
            .eq("id_user", userId);

        if (deviceError) {
            console.error(
                `[Express] DB Error (perangkat):`,
                deviceError.message,
            );
            throw deviceError;
        }

        // 2. Ambil data profil user (Gunakan supabaseAdmin agar tembus RLS)
        const { data: userProfile, error: userError } = await supabaseAdmin
            .from("pengguna")
            .select("*")
            .eq("id_user", userId)
            .single();

        if (userError) {
            console.error(`[Express] DB Error (pengguna):`, userError.message);
        }

        console.log(
            `[Express] Success: Found ${devices?.length || 0} devices for user ${userProfile?.nama || userId}`,
        );

        res.json({
            user: userProfile || null,
            devices: devices || [],
        });
    } catch (err) {
        console.error("[Express Error GET by User]:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// [GET] Lihat Perangkat Saya (Milik User Terautentikasi)
router.get("/my", async (req, res) => {
    const { data, error } = await supabaseAdmin
        .from("perangkat")
        .select("*")
        .eq("id_user", req.user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

// [GET] Semua Perangkat (Admin)
router.get("/all", async (req, res) => {
    const { data, error } = await supabaseAdmin.from("perangkat").select("*");

    if (error) return res.status(400).json({ error: error.message });
    res.json(data || []);
});

// [GET] Detail Perangkat - PAKAI id_perangkat
router.get("/:id", async (req, res) => {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
        .from("perangkat")
        .select("*")
        .eq("id_perangkat", id)
        .single();

    if (error)
        return res.status(404).json({ error: "Perangkat tidak ditemukan" });
    res.json(data);
});

// [POST] Tambah Perangkat + Foto
router.post("/", upload.single("foto_perangkat"), async (req, res) => {
    try {
        const { nama, deskripsi, merk, model, serial_number } = req.body;
        const file = req.file;

        if (!nama || !file) {
            return res
                .status(400)
                .json({ message: "Nama dan Foto Perangkat wajib diisi" });
        }

        // 1. Upload Foto ke Storage (Pakai Admin)
        const fileExt = file.originalname.split(".").pop();
        const fileName = `device-${req.user.id}-${Date.now()}.${fileExt}`;
        const filePath = `gambar/perangkat_foto_perangkat/${fileName}`;

        const { error: upError } = await supabaseAdmin.storage
            .from("teknisiku_storage")
            .upload(filePath, file.buffer, {
                contentType: file.mimetype,
                upsert: true,
            });

        if (upError) throw upError;

        // Ambil URL (Pakai Admin)
        const { data: urlData } = supabaseAdmin.storage
            .from("teknisiku_storage")
            .getPublicUrl(filePath);

        // 2. Insert ke Database (Pakai Admin)
        const { data, error } = await supabaseAdmin
            .from("perangkat")
            .insert([
                {
                    id_user: req.user.id,
                    nama,
                    deskripsi,
                    merk,
                    model,
                    serial_number,
                    foto_perangkat: urlData.publicUrl,
                    status: "normal",
                },
            ])
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error("[Express Error POST]:", err.message);
        res.status(400).json({ error: err.message });
    }
});

// [POST] Update Perangkat
router.post("/:id", upload.single("foto_perangkat"), async (req, res) => {
    const { id } = req.params;
    const file = req.file;

    try {
        console.log(`\n[Express] === UPDATE DEVICE ID: ${id} ===`);
        console.log(`[Express] Body Received:`, req.body);
        console.log(`[Express] File Received:`, file ? file.originalname : "NULL");

        const allowedFields = [
            "nama",
            "deskripsi",
            "merk",
            "model",
            "serial_number",
            "status",
        ];

        const updates = {};

        // 1. Masukkan field teks biasa
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        // 2. Logika Khusus Foto (Prioritas)
        if (req.body.status_foto === "hapus") {
            // JIKA USER MINTA HAPUS
            updates.foto_perangkat = null;
            console.log(`[Express] Action: DELETING PHOTO`);
        } else if (file) {
            // JIKA USER UPLOAD FOTO BARU
            console.log(`[Express] Action: UPLOADING NEW PHOTO`);
            const fileExt = file.originalname.split(".").pop();
            const fileName = `device-${id}-${Date.now()}.${fileExt}`;
            const filePath = `gambar/perangkat_foto_perangkat/${fileName}`;

            const { error: upError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(filePath, file.buffer, {
                    contentType: file.mimetype,
                    upsert: true,
                });

            if (upError) throw upError;

            const { data: urlData } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(filePath);

            updates.foto_perangkat = urlData.publicUrl;
        } else {
            console.log(`[Express] Action: KEEP EXISTING PHOTO (NO CHANGE)`);
        }

        // 3. Validasi Status
        if (updates.status) {
            const allowedStatus = [
                "normal",
                "menunggu",
                "dalam antrian",
                "dikerjakan",
                "selesai",
                "dibatalkan",
            ];
            if (!allowedStatus.includes(updates.status)) {
                return res.status(400).json({ error: "Status tidak valid" });
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Tidak ada data yang dikirim untuk diperbarui",
            });
        }

        // 3. Update ke Database (Pakai Admin)
        const { data, error } = await supabaseAdmin
            .from("perangkat")
            .update(updates)
            .eq("id_perangkat", id)
            .select();

        if (error) throw error;

        if (!data || data.length === 0) {
            return res
                .status(404)
                .json({ message: "Perangkat tidak ditemukan" });
        }

        console.log("[Express] Update Berhasil!");
        res.json(data[0]);
    } catch (err) {
        console.error("[Express Error Update]:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// [DELETE] Hapus Perangkat (Pakai Admin)
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    const { error } = await supabaseAdmin
        .from("perangkat")
        .delete()
        .eq("id_perangkat", id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "Perangkat berhasil dihapus" });
});

module.exports = router;
