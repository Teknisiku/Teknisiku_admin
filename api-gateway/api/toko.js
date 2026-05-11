const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
require("dotenv").config();

const upload = multer({ storage: multer.memoryStorage() });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Helper Upload
const uploadToSupabase = async (file, prefix) => {
    const fileName = `${prefix}-${Date.now()}-${file.originalname.replace(/\s/g, '_')}`;
    const { error } = await supabase.storage
        .from("toko")
        .upload(fileName, file.buffer, { contentType: file.mimetype, upsert: true });
    if (error) throw error;
    return fileName;
};

// GET All
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabase.from("toko").select("*").order('created_at', { ascending: false });
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST Create (With Anti-Duplicate Logic)
router.post("/", upload.fields([{ name: "logo_toko", maxCount: 1 }, { name: "surat_izin_usaha", maxCount: 1 }]), async (req, res) => {
    try {
        const { nama_toko, deskripsi } = req.body;

        // PROTEKSI: Cek apakah nama_toko sudah ada (Cegah Double SQL)
        const { data: existing } = await supabase.from("toko").select("nama_toko").eq("nama_toko", nama_toko).maybeSingle();
        if (existing) {
            return res.status(409).json({ message: "Toko dengan nama tersebut sudah ada" });
        }

        let logo_toko = null;
        let surat_izin_usaha = null;

        if (req.files?.["logo_toko"]) logo_toko = await uploadToSupabase(req.files["logo_toko"][0], "logo");
        if (req.files?.["surat_izin_usaha"]) surat_izin_usaha = await uploadToSupabase(req.files["surat_izin_usaha"][0], "surat");

        const { data, error } = await supabase
            .from("toko")
            .insert({ nama_toko, logo_toko, deskripsi, surat_izin_usaha })
            .select().single();

        if (error) throw error;
        res.status(201).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH Update
router.patch("/:id", upload.fields([{ name: "logo_toko", maxCount: 1 }, { name: "surat_izin_usaha", maxCount: 1 }]), async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = {};
        
        if (req.body.nama_toko) updateData.nama_toko = req.body.nama_toko;
        if (req.body.deskripsi !== undefined) updateData.deskripsi = req.body.deskripsi;

        if (req.files?.["logo_toko"]) updateData.logo_toko = await uploadToSupabase(req.files["logo_toko"][0], "logo");
        if (req.files?.["surat_izin_usaha"]) updateData.surat_izin_usaha = await uploadToSupabase(req.files["surat_izin_usaha"][0], "surat");

        const { data, error } = await supabase.from("toko").update(updateData).eq("id_toko", id).select();

        if (error) throw error;
        res.status(200).json(data[0] || { message: "No data updated" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE
router.delete("/:id", async (req, res) => {
    try {
        const { error } = await supabase.from("toko").delete().eq("id_toko", req.params.id);
        if (error) throw error;
        res.status(200).json({ message: "Data toko berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;