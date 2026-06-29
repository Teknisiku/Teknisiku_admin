const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");

// Muat variabel .env dari folder utama
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY // Menggunakan Service Role Key agar bypass RLS
);

// Inisialisasi Firebase Admin
try {
    const serviceAccount = require("../firebase-service-account.json");
    if (!getApps().length) {
        initializeApp({
            credential: cert(serviceAccount)
        });
        console.log("[FCM] Firebase Admin SDK Initialized");
    }
} catch (error) {
    console.warn("[FCM] Warning: Firebase Admin SDK failed to initialize. Pastikan file firebase-service-account.json sudah ada.");
    console.error(error.message);
}

/**
 * Shared Notification Helper
 */
async function sendNotification({ id_user, title, body, type, relation_id }) {
    try {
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

        // Fetch User FCM Token
        const { data: userProfile } = await supabase
            .from("pengguna")
            .select("fcm_token")
            .eq("id_user", id_user)
            .single();

        const fcmToken = userProfile?.fcm_token;
        if (fcmToken) {
            console.log(`[FCM] Sending push notification to ${fcmToken}: ${title} - ${body}`);
            
            const message = {
                notification: {
                    title: title,
                    body: body,
                },
                data: {
                    type: type || "default",
                    relation_id: relation_id || "",
                },
                token: fcmToken,
            };

            try {
                const response = await getMessaging().send(message);
                console.log("[FCM] Successfully sent message:", response);
            } catch (fcmError) {
                console.error("[FCM] Error sending message:", fcmError.message);
            }
        }

        return newNotif;
    } catch (error) {
        console.error("Error sending notification:", error.message);
        throw error;
    }
}

// ==========================================
// 1. ENDPOINT: UPDATE FCM TOKEN (Flutter)
// ==========================================
router.post("/update-fcm", async (req, res) => {
    try {
        console.log("[FCM-DEBUG] /update-fcm called");
        const token = req.headers.authorization?.split(" ")[1];
        console.log(`[FCM-DEBUG] Received token exactly: "${token}"`);
        if (!token) {
            console.log("[FCM-DEBUG] Missing token");
            return res.status(401).json({ message: "Unauthenticated" });
        }

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) {
            console.log("[FCM-DEBUG] Token invalid:", authError);
            return res.status(401).json({ message: "Token tidak valid" });
        }

        const { fcm_token } = req.body;
        console.log("[FCM-DEBUG] FCM token to update:", fcm_token, "for user:", user.id);
        if (!fcm_token) return res.status(400).json({ message: "FCM Token wajib diisi" });

        const { data, error } = await supabase
            .from("pengguna")
            .update({ fcm_token: fcm_token })
            .eq("id_user", user.id)
            .select();

        if (error) {
            console.log("[FCM-DEBUG] DB Update error:", error);
            throw error;
        }

        console.log("[FCM-DEBUG] Update successful:", data);
        res.status(200).json({
            message: "FCM Token berhasil diperbarui!",
            data: data
        });
    } catch (error) {
        console.error("[FCM-DEBUG] Internal error:", error);
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// 1.1 ENDPOINT: DELETE FCM TOKEN (Logout)
// ==========================================
router.post("/delete-fcm", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token tidak valid" });

        const { error } = await supabase
            .from("pengguna")
            .update({ fcm_token: null })
            .eq("id_user", user.id)
            .select();

        if (error) throw error;

        res.status(200).json({
            message: "FCM Token berhasil dihapus!",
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

        const newNotif = await sendNotification({
            id_user,
            title,
            body,
            type,
            relation_id
        });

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
        const { page, limit } = req.query;
        const isPaginated = !!page;

        let query = supabase
            .from("notifikasi")
            .select("*", { count: "exact" })
            .eq("id_user", id_user);

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const from = (pageNum - 1) * limitNum;
            const to = from + limitNum - 1;
            query = query.range(from, to);
        }

        query = query.order("created_at", { ascending: false });

        const { data, count, error } = await query;

        if (error) throw error;

        if (isPaginated) {
            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit || 10, 10);
            const totalPages = Math.ceil(count / limitNum);

            res.status(200).json({
                message: `Berhasil mengambil notifikasi untuk user: ${id_user}`,
                data: data,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total_items: count,
                    total_pages: totalPages,
                    has_next_page: pageNum < totalPages
                }
            });
        } else {
            res.status(200).json({
                message: `Berhasil mengambil semua notifikasi untuk user: ${id_user}`,
                data: data
            });
        }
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
// 4.1 ENDPOINT: DELETE ALL NOTIFIKASI
// ==========================================
router.delete("/hapus-semua", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // Verifikasi user dari token
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token tidak valid" });

        // Hapus semua notifikasi milik user tersebut
        const { data, error } = await supabase
            .from("notifikasi")
            .delete()
            .eq("id_user", user.id)
            .select();

        if (error) throw error;

        res.status(200).json({
            message: `Semua notifikasi berhasil dihapus!`,
            data: data
        });
    } catch (error) {
        console.error("Delete All Notif Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// 5. ENDPOINT: DELETE NOTIFIKASI
// ==========================================
router.delete("/hapus/:id", async (req, res) => {
    try {
        const { id } = req.params; 
        const token = req.headers.authorization?.split(" ")[1];
        
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // Verifikasi user dari token
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token tidak valid" });

        // Hapus dengan filter id_user agar tidak bisa hapus punya orang lain
        const { data, error } = await supabase
            .from("notifikasi")
            .delete()
            .eq("id", id)
            .eq("id_user", user.id)
            .select();

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Notifikasi tidak ditemukan atau bukan milik Anda" });
        }

        res.status(200).json({
            message: `Notifikasi berhasil dihapus!`,
            data: data
        });
    } catch (error) {
        console.error("Delete Notif Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// Export both router and helper
module.exports = { router, sendNotification };
