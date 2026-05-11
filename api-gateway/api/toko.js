const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Konfigurasi Multer Memory Storage & Limit 2MB
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // Batas 2MB
});

const uploadTokoFiles = upload.fields([
    { name: 'logo_toko', maxCount: 1 },
    { name: 'surat_izin_usaha', maxCount: 1 }
]);

// Helper Upload ke Supabase Storage
const uploadToSupabase = async (file, folderPath) => {
    const fileExt = file.originalname.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folderPath}/${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from("teknisiku_storage")
        .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: true,
        });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
        .from("teknisiku_storage")
        .getPublicUrl(filePath);

    return publicUrl;
};

// --- ROUTES API TOKO ---

// 1. GET ALL TOKO
router.get("/toko", async (req, res) => {
    try {
        const { data, error } = await supabase.from("toko").select("*").order('created_at', { ascending: false });
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. CREATE TOKO (POST)
router.post("/toko", uploadTokoFiles, async (req, res) => {
    try {
        const { nama_toko, deskripsi } = req.body;
        let insertData = { nama_toko, deskripsi };

        if (req.files) {
            if (req.files['logo_toko']) {
                insertData.logo_toko = await uploadToSupabase(req.files['logo_toko'][0], 'gambar/toko_logo_toko');
            }
            if (req.files['surat_izin_usaha']) {
                insertData.surat_izin_usaha = await uploadToSupabase(req.files['surat_izin_usaha'][0], 'dokumen/toko_surat_izin_usaha');
            }
        }

        const { data, error } = await supabase.from("toko").insert([insertData]).select();
        if (error) throw error;
        res.status(201).json({ message: "Toko berhasil dibuat", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. UPDATE TOKO (PATCH)
router.patch("/toko/:id", uploadTokoFiles, async (req, res) => {
    try {
        const { id } = req.params;
        const { nama_toko, deskripsi } = req.body;
        
        // Hanya masukkan data yang ada di body untuk diupdate
        let updateData = {};
        if (nama_toko !== undefined) updateData.nama_toko = nama_toko;
        if (deskripsi !== undefined) updateData.deskripsi = deskripsi;

        if (req.files) {
            if (req.files['logo_toko']) {
                updateData.logo_toko = await uploadToSupabase(req.files['logo_toko'][0], 'gambar/toko_logo_toko');
            }
            if (req.files['surat_izin_usaha']) {
                updateData.surat_izin_usaha = await uploadToSupabase(req.files['surat_izin_usaha'][0], 'dokumen/toko_surat_izin_usaha');
            }
        }

        const { data, error } = await supabase.from("toko").update(updateData).eq("id_toko", id).select();
        if (error) throw error;
        res.status(200).json({ message: "Toko berhasil diperbarui", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. DELETE TOKO
router.delete("/toko/:id", async (req, res) => {
    try {
        const { error } = await supabase.from("toko").delete().eq("id_toko", req.params.id);
        if (error) throw error;
        res.status(200).json({ message: "Toko berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;