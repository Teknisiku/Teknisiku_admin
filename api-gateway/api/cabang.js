const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const path = require("path");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024, // 2MB
    },
});

const getAuthUser = async (req) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return { error: "Unauthenticated" };

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser(token);
    if (error || !user) return { error: "Token Invalid" };
    return { user };
};

// 1. [GET] List Semua Cabang
router.get("/", async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. [POST] Tambah Cabang Baru (Dengan Upload Gambar)
router.post("/", upload.single("gambar"), async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const {
            id_toko,
            id_owner,
            nama_cabang,
            no_telp_cabang,
            alamat_lengkap,
            koordinat_gps,
        } = req.body;

        let gambar = null;

        // Logika Upload Gambar Jika File Tersedia
        if (req.file) {
            // Kita bedakan foldernya khusus untuk cabang
            const fileName = `gambar/cabang_gambar/${Date.now()}-${req.file.originalname}`;

            const { error: uploadError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(fileName, req.file.buffer, {
                    contentType: req.file.mimetype,
                });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(fileName);

            gambar = publicUrlData.publicUrl;
        }

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .insert([
                {
                    id_toko,
                    id_owner,
                    nama_cabang,
                    no_telp_cabang,
                    alamat_lengkap,
                    koordinat_gps,
                    gambar, // Menyisipkan URL gambar ke database
                },
            ])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({
            message: "Cabang berhasil ditambahkan",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. [PUT] Update Data Cabang (Dengan Upload Gambar)
router.put("/:id", upload.single("gambar"), async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const allowedFields = [
            "nama_cabang",
            "no_telp_cabang",
            "alamat_lengkap",
            "koordinat_gps",
            "status_approval",
            "status_toko",
        ];

        const updateData = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        // Logika Upload Gambar Baru Jika File Tersedia
        if (req.file) {
            const fileName = `gambar/cabang_gambar/${Date.now()}-${req.file.originalname}`;

            const { error: uploadError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(fileName, req.file.buffer, {
                    contentType: req.file.mimetype,
                });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(fileName);

            // Tambahkan URL gambar baru ke object updateData
            updateData.gambar = publicUrlData.publicUrl;
        }

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .update(updateData)
            .eq("id_cabang", id)
            .select()
            .single();

        if (error) throw error;
        res.status(200).json({
            message: "Data cabang berhasil diperbarui",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. [DELETE] Hapus Cabang
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { error } = await supabaseAdmin
            .from("cabang")
            .delete()
            .eq("id_cabang", id);

        if (error) throw error;
        res.status(200).json({ message: "Cabang berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
