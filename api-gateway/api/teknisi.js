const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

router.post("/apply", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === PROSES APPLY TEKNISI ===`);

    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Ambil ID User dari Token
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { id_cabang, deskripsi, ijazah, ktp, sertifikat } = req.body;

        // 2. Cek apakah sudah terdaftar
        const { data: existing } = await supabaseAdmin
            .from("teknisi")
            .select("id_user")
            .eq("id_user", user.id)
            .single();

        if (existing) return res.status(400).json({ message: "Anda sudah mengirim pengajuan teknisi" });

        // 3. Eksekusi ke Tabel Teknisi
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

        // 4. Update Role di Tabel Pengguna menjadi 'teknisi'
        const { error: roleError } = await supabaseAdmin
            .from("pengguna")
            .update({ role: 'teknisi' })
            .eq("id_user", user.id);

        if (roleError) throw roleError;

        console.log(`[${requestId}] SUCCESS: User ${user.id} naik level jadi Teknisi`);
        res.status(201).json({
            message: "Selamat! Pendaftaran teknisi berhasil.",
            new_role: "teknisi"
        });

    } catch (error) {
        console.error(`[${requestId}] ERROR:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
