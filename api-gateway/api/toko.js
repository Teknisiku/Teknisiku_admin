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
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabase.from("toko").select("*").order('created_at', { ascending: false });
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. CREATE TOKO (POST)
router.post("/", uploadTokoFiles, async (req, res) => {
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

// 3. UPDATE TOKO (Gunakan POST agar file terbaca sempurna)
router.post("/:id", uploadTokoFiles, async (req, res) => {
    try {
        const { id } = req.params;
        const { nama_toko, deskripsi } = req.body;

        let updateData = {};
        if (nama_toko) updateData.nama_toko = nama_toko;
        if (deskripsi) updateData.deskripsi = deskripsi;

        if (req.files) {
            if (req.files['logo_toko']) {
                updateData.logo_toko = await uploadToSupabase(req.files['logo_toko'][0], 'gambar/toko_logo_toko');
            }
            if (req.files['surat_izin_usaha']) {
                updateData.surat_izin_usaha = await uploadToSupabase(req.files['surat_izin_usaha'][0], 'dokumen/toko_surat_izin_usaha');
            }
        }

        // Jalankan update ke Supabase
        const { data, error } = await supabase
            .from("toko")
            .update(updateData)
            .eq("id_toko", id)
            .select();

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Toko tidak ditemukan" });
        }

        res.status(200).json({ message: "Toko berhasil diperbarui", data: data[0] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. DELETE TOKO
router.delete("/:id", async (req, res) => {
    try {
        const { error } = await supabase.from("toko").delete().eq("id_toko", req.params.id);
        if (error) throw error;
        res.status(200).json({ message: "Toko berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. GET ANTRIAN SETTINGS
router.get("/antrian-settings/:id_toko", async (req, res) => {
    try {
        const { id_toko } = req.params;
        const { data, error } = await supabase
            .from("tipe_antrian_toko")
            .select("*")
            .eq("id_toko", id_toko)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116: JSON object requested, but no rows returned

        // Jika data belum ada, berikan default value sesuai instruksi DB
        if (!data) {
            return res.status(200).json({
                id_toko,
                harga_regular: 0,
                keterangan_regular: 'Layanan servis standar',
                estimasi_regular: '2-4 Hari',
                is_express_active: false,
                harga_express: 25000,
                keterangan_express: 'Layanan servis prioritas',
                estimasi_express: '< 1 Hari'
            });
        }

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. SAVE/UPDATE ANTRIAN SETTINGS (POST)
router.post("/antrian-settings/:id_toko", async (req, res) => {
    try {
        const { id_toko } = req.params;
        const {
            harga_regular,
            keterangan_regular,
            estimasi_regular,
            is_express_active,
            harga_express,
            keterangan_express,
            estimasi_express
        } = req.body;

        const updateData = {
            id_toko,
            harga_regular,
            keterangan_regular,
            estimasi_regular,
            is_express_active,
            harga_express,
            keterangan_express,
            estimasi_express,
            updated_at: new Date()
        };

        const { data, error } = await supabase
            .from("tipe_antrian_toko")
            .upsert(updateData)
            .select()
            .single();

        if (error) throw error;
        res.status(200).json({
            message: "Pengaturan antrian berhasil disimpan",
            data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;