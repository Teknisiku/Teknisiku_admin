const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

// Muat variabel .env dari folder utama
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY // Menggunakan Service Role Key agar bypass RLS
);

// ==========================================
// 1. ENDPOINT: UPDATE FCM TOKEN (Flutter)
// ==========================================
router.post("/update-fcm", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token tidak valid" });

        const { fcm_token } = req.body;
        if (!fcm_token) return res.status(400).json({ message: "FCM Token wajib diisi" });

        const { data, error } = await supabase
            .from("pengguna")
            .update({ fcm_token: fcm_token })
            .eq("id_user", user.id)
            .select();

        if (error) throw error;

        res.status(200).json({
            message: "FCM Token berhasil diperbarui!",
            data: data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// 2. ENDPOINT: CREATE / KIRIM NOTIFIKASI (Laravel Admin)
// ==========================================
router.post("/kirim", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { id_user, title, body, type, relation_id } = req.body;

        if (!id_user || !title || !body || !type) {
            return res.status(400).json({ message: "Data input notifikasi tidak lengkap" });
        }

        const { data: newNotif, error: dbError } = await supabase
            .from("notifikasi")
            .insert([
                {
                    id_user,
                    title,
                    body,
                    type,
                    relation_id: relation_id || null
                }
            ])
            .select()
            .single();

        if (dbError) throw dbError;

        // --- PLACEHOLDER FCM SIGNAL ---
        const { data: userProfile } = await supabase
            .from("pengguna")
            .select("fcm_token")
            .eq("id_user", id_user)
            .single();

        console.log(`[FCM Sinyal] Mengirim push notif ke: ${userProfile?.fcm_token || 'Token Kosong'}`);

        res.status(200).json({
            message: "Notifikasi berhasil disimpan ke database dan diproses!",
            data: newNotif
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// 3. ENDPOINT: GET ALL NOTIFIKASI BY USER ID
// ==========================================
router.get("/user/:id_user", async (req, res) => {
    try {
        const { id_user } = req.params;

        const { data, error } = await supabase
            .from("notifikasi")
            .select("*")
            .eq("id_user", id_user)
            .order("created_at", { ascending: false });

        if (error) throw error;

        res.status(200).json({
            message: `Berhasil mengambil semua notifikasi untuk user: ${id_user}`,
            data: data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// 4. ENDPOINT: UPDATE STATUS (Tandai Sudah Dibaca)
// ==========================================
router.put("/baca/:id", async (req, res) => {
    try {
        const { id } = req.params; // ID Notifikasi (UUID)

        const { data, error } = await supabase
            .from("notifikasi")
            .update({ is_read: true })
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({
            message: "Notifikasi berhasil ditandai sebagai telah dibaca!",
            data: data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// 5. ENDPOINT: DELETE NOTIFIKASI
// ==========================================
router.delete("/hapus/:id", async (req, res) => {
    try {
        const { id } = req.params; // ID Notifikasi (UUID)

        const { data, error } = await supabase
            .from("notifikasi")
            .delete()
            .eq("id", id)
            .select();

        if (error) throw error;

        res.status(200).json({
            message: `Notifikasi dengan ID ${id} berhasil dihapus!`,
            data: data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;