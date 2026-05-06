const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);


router.post("/apply", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Ambil ID User dari token
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { id_cabang, deskripsi, ijazah, ktp, sertifikat } = req.body;

        // 2. Cek apakah Cabang yang dipilih valid
        const { data: cabang } = await supabaseAdmin
            .from("cabang")
            .select("id_cabang")
            .eq("id_cabang", id_cabang)
            .single();

        if (!cabang) return res.status(400).json({ message: "ID Cabang tidak ditemukan" });

        // 3. Masukkan data ke tabel teknisi
        const { error: techError } = await supabaseAdmin
            .from("teknisi")
            .insert({
                id_user: user.id,
                id_cabang,
                deskripsi,
                ijazah,
                ktp,
                sertifikat
            });

        if (techError) throw techError;

        // 4. Update Role di tabel pengguna menjadi 'teknisi'[cite: 1]
        const { error: roleError } = await supabaseAdmin
            .from("pengguna")
            .update({ role: 'teknisi' }) // Pastikan 'teknisi' ada di check constraint database[cite: 1]
            .eq("id_user", user.id);

        if (roleError) throw roleError;

        res.status(201).json({
            message: "Berhasil! Kamu sekarang resmi menjadi Teknisi.",
            new_role: "teknisi"
        });

    } catch (error) {
        console.error("Apply Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
