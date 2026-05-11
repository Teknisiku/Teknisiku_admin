const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// Pastikan .env dimuat sebelum createClient
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // Batasi maksimal 2MB
});

// [GET] List Semua Laporan (untuk Admin) atau Laporan Milik User
router.get("/", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const {
            data: { user },
        } = await supabase.auth.getUser(token);

        // Ambil role untuk filter
        const { data: profile } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        let query = supabaseAdmin
            .from("laporan")
            .select(
                `
                *,
                transaksi:id_transaksi (
                    status_servis,
                    id_user,
                    pengguna:id_user (nama),
                    perangkat:id_perangkat (nama, merk)
                )
            `,
            )
            .order("waktu", { ascending: false });

        // Jika bukan admin, hanya ambil laporan dari transaksi milik user tersebut
        if (profile.role !== "admin") {
            query = query.eq("transaksi.id_user", user.id);
        }

        const { data, error } = await query;
        if (error) throw error;

        res.status(200).json(data);
    } catch (error) {
        console.error("Fetch Laporan Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] Detail Laporan Spesifik
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin
            .from("laporan")
            .select(
                `
                *,
                transaksi (*)
            `,
            )
            .eq("id_laporan", id)
            .single();

        if (error) throw error;
        if (!data)
            return res.status(404).json({ message: "Laporan tidak ditemukan" });

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @post /api/laporan
 * @summary Submit laporan transaksi dengan upload gambar
 */
router.post("/", upload.single("gambar"), async (req, res) => {
    try {
        const { id_transaksi, alasan } = req.body;
        const file = req.file;

        if (!id_transaksi || !alasan || !file) {
            return res
                .status(400)
                .json({ message: "Data laporan tidak lengkap" });
        }

        // 1. Upload Gambar ke Supabase Storage
        const fileExt = file.originalname.split(".").pop();
        const fileName = `report-${Date.now()}.${fileExt}`;
        const filePath = `gambar/laporan_gambar/${fileName}`;

        const { error: uploadError } = await supabaseAdmin.storage
            .from("teknisiku_storage")
            .upload(filePath, file.buffer, {
                contentType: file.mimetype,
                upsert: true,
            });

        if (uploadError) throw uploadError;

        // 2. Ambil Public URL Gambar
        const {
            data: { publicUrl },
        } = supabaseAdmin.storage
            .from("teknisiku_storage")
            .getPublicUrl(filePath);

        // 3. Simpan data ke tabel laporan
        // id_laporan dan waktu biasanya auto-generated di database (UUID & Default Now)
        const { data, error: dbError } = await supabaseAdmin
            .from("laporan")
            .insert({
                id_transaksi,
                alasan,
                gambar: publicUrl,
            })
            .select();

        if (dbError) throw dbError;

        res.status(201).json({
            message: "Laporan berhasil dikirim",
            data: data[0],
        });
    } catch (error) {
        console.error("Laporan Error:", error.message);
        res.status(500).json({
            message: "Gagal membuat laporan: " + error.message,
        });
    }
});

/**
 * @delete /api/laporan/:id
 * @summary Menghapus laporan berdasarkan ID
 */
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Gunakan supabaseAdmin untuk bypass RLS
        const { data, error } = await supabaseAdmin
            .from("laporan")
            .delete()
            .eq("id_laporan", id)
            .select();

        if (error) throw error;

        if (data.length === 0) {
            return res.status(404).json({ message: "Laporan tidak ditemukan" });
        }

        res.status(200).json({
            message: "Laporan berhasil dihapus",
            data: data[0],
        });
    } catch (error) {
        console.error("Delete Laporan Error:", error.message);
        res.status(500).json({
            message: "Gagal menghapus laporan: " + error.message,
        });
    }
});

module.exports = router;
