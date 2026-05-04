const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

// Pastikan .env dimuat sebelum createClient
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

console.log("--- DEBUG ENV ---");
console.log("URL:", process.env.SUPABASE_URL);
console.log("KEY LENGTH:", process.env.SUPABASE_SERVICE_ROLE_KEY ? process.env.SUPABASE_SERVICE_ROLE_KEY.length : "KOSONG");
console.log("-----------------");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Pakai ini, jangan ANON_KEY
);

// --- Login Endpoint ---
router.post('/login', async (req, res) => {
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
    const { data: profile, error: profileError } = await supabase
        .from('pengguna')
        .select('*')
        .eq('id_user', data.user.id)
        .single();

    if (profileError) {
        console.error("Profil error:", profileError.message);
    }

    res.json({
        token: data.session.access_token,
        user: profile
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
        const { data: adminCheck } = await supabase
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
        const { data: semuaPengguna, error } = await supabase
            .from("pengguna")
            .select("*");

        if (error) throw error;
        res.status(200).json(semuaPengguna);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
