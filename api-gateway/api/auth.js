const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");

// Pastikan .env dimuat sebelum createClient
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // Batasi maksimal 2MB
});

console.log("--- DEBUG ENV ---");
console.log("URL:", process.env.SUPABASE_URL);
console.log(
    "KEY LENGTH:",
    process.env.SUPABASE_SERVICE_ROLE_KEY
        ? process.env.SUPABASE_SERVICE_ROLE_KEY.length
        : "KOSONG",
);
console.log("-----------------");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// --- Login Endpoint ---
router.post("/login", async (req, res) => {
    // 1. PASTIKAN BARIS INI ADA
    const { email, password } = req.body;

    // 2. Autentikasi ke Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
        email, // Variabel ini harus didefinisikan di atas
        password,
    });

    if (error) return res.status(401).json({ message: error.message });

    // 3. Ambil detail tambahan dari tabel pengguna
    // Gunakan Service Role Key agar tidak terhalang RLS (seperti saran sebelumnya)
    const { data: profile, error: profileError } = await supabaseAdmin
        .from("pengguna")
        .select("*")
        .eq("id_user", data.user.id)
        .single();

    if (profileError) {
        console.error("Profil error:", profileError.message);
    }

    res.json({
        token: data.session.access_token,
        user: profile,
    });
});

// --- Get All Users (Admin Only) ---
router.get("/admin/pengguna", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Dapatkan user dari token (Identitas untuk RLS)
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user) throw new Error("Token tidak valid");

        // 2. Verifikasi Role Admin di database
        const { data: adminCheck } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        if (adminCheck?.role !== "admin") {
            return res
                .status(403)
                .json({ message: "Akses ditolak! Anda bukan admin." });
        }

        // 3. Ambil data (Akan berhasil jika Policy RLS Admin sudah dibuat)
        const { data: semuaPengguna, error } = await supabaseAdmin
            .from("pengguna")
            .select("*");

        if (error) throw error;
        res.status(200).json(semuaPengguna);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post("/profile/upload", upload.single("image"), async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token tidak valid" });

        if (!req.file)
            return res
                .status(400)
                .json({ message: "Pilih file terlebih dahulu" });

        const fileExt = req.file.originalname.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `gambar/pengguna_gambar_profile/${fileName}`;

        // 1. Upload ke Storage
        const { error: uploadError } = await supabaseAdmin.storage
            .from("teknisiku_storage")
            .upload(filePath, req.file.buffer, {
                contentType: req.file.mimetype,
                upsert: true,
            });

        if (uploadError) throw uploadError;

        const {
            data: { publicUrl },
        } = supabaseAdmin.storage.from("teknisiku_storage").getPublicUrl(filePath);

        // 2. Gunakan UPSERT agar jika data tidak ditemukan, dia akan membuat baris baru
        // Ini memastikan kolom gambar_profile tidak akan kosong lagi
        const { data: updateResult, error: updateError } = await supabaseAdmin
            .from("pengguna")
            .upsert(
                {
                    id_user: user.id, // Pastikan ID User masuk
                    email: user.email, // Pastikan Email masuk
                    gambar_profile: publicUrl,
                },
                { onConflict: "email" },
            ) // Jika email bentrok, lakukan update
            .select();

        if (updateError) throw updateError;

        res.status(200).json({
            message: "Foto profil berhasil diperbarui!",
            url: publicUrl,
            data: updateResult,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
module.exports = router;
