const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);

// Client Admin (Pakai Service Role Key) - Buat narik data tembus RLS
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

router.get("/profile", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === GET ALL USERS (BYPASS MODE) ===`);

    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Cek dulu tokennya valid atau nggak pake client biasa
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        // 2. Tarik SEMUA data pake supabaseAdmin (Ini yang bikin 0 jadi muncul)
        const { data: semuaData, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .select("*");

        if (dbError) throw dbError;

        console.log(
            `[${requestId}] Success: ${semuaData.length} users fetched!`,
        );
        return res.json(semuaData);
    } catch (error) {
        console.error(`[${requestId}] ERROR:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

// [PATCH] Update Profil (Hanya Nama & Gambar)
router.patch("/profile", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // Identifikasi user dari token
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        // Batasi hanya kolom ini yang bisa diupdate
        const { nama, gambar_profile } = req.body;

        const { data: updated, error: uError } = await supabaseAdmin
            .from("pengguna")
            .update({ nama, gambar_profile })
            .eq("id_user", user.id) // Update berdasarkan ID dari token
            .select()
            .single();

        if (uError) throw uError;
        res.json({ message: "Update Berhasil", data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
