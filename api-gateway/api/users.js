const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // Batasi maksimal 2MB
});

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

        // 2. Tarik data profil milik user ini saja
        const { data: profile, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .select("*")
            .eq("id_user", user.id)
            .single();

        if (dbError) throw dbError;

        console.log(`[${requestId}] Success: Profile for ${user.email} fetched!`);
        return res.json(profile);
    } catch (error) {
        console.error(`[${requestId}] ERROR:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

// Cukup "/profile" karena prefix "/api/user" sudah diatur di index.js
router.post("/profile", upload.single("gambar_profile"), async (req, res) => {
    try {
        // Karena di index.js sudah ada authenticateToken,
        // harusnya req.user sudah terisi (tergantung isi middleware kamu)
        // Tapi kita ambil manual lagi dari header biar aman:
        const token = req.headers.authorization?.split(" ")[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { nama } = req.body;
        const file = req.file;

        if (!nama || !file) return res.status(400).json({ message: "Nama dan Gambar wajib diisi" });

        const fileExt = file.originalname.split(".").pop();
        const fileName = `profile-${user.id}.${fileExt}`;
        const filePath = `gambar/pengguna_gambar_profile/${fileName}`;

        await supabaseAdmin.storage
            .from("teknisiku_storage")
            .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: true });

        const { data: urlData } = supabaseAdmin.storage.from("teknisiku_storage").getPublicUrl(filePath);

        const { data: updated, error: uError } = await supabaseAdmin
            .from("pengguna")
            .update({ nama, gambar_profile: urlData.publicUrl })
            .eq("id_user", user.id)
            .select()
            .single();

        if (uError) throw uError;
        res.json({ message: "Update Berhasil", data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
