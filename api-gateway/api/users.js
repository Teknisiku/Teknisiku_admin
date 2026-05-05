const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

// Pastikan .env dimuat paling awal
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);

// --- Endpoint Login tetap sama ---
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    console.log(`[LOG] Mencoba login untuk: ${email}`);

    // 1. Auth ke Supabase
    const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
            email,
            password,
        });

    if (authError) return res.status(401).json({ message: authError.message });

    // 2. Ambil Profil dari tabel 'pengguna'
    // Gunakan id_user untuk filter karena itu relasi UUID-nya
    const { data: profile, error: profileError } = await supabase
        .from("pengguna")
        .select("*")
        .eq("id_user", authData.user.id); // Cari yang ID-nya cocok

    if (profileError || !profile || profile.length === 0) {
        console.error("[ERROR] Profil tidak ditemukan di tabel pengguna");
        return res.status(404).json({ message: "Profil tidak ditemukan" });
    }

    console.log(`[SUCCESS] User ${email} login sebagai ${profile[0].role}`);

    // Kembalikan data profil index ke-0
    res.json({
        token: authData.session.access_token,
        user: profile[0],
    });
});

// --- Endpoint Admin ---
router.get("/admin/pengguna", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user) throw new Error("Token tidak valid");

        // Gunakan .maybeSingle() agar tidak error jika data tidak ditemukan
        const { data: adminCheck } = await supabase
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .maybeSingle();

        if (!adminCheck || adminCheck.role !== "admin") {
            return res
                .status(403)
                .json({ message: "Akses ditolak! Anda bukan admin." });
        }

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
