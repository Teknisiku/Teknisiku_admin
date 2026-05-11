const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Upload middleware
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB
    }
});

// Middleware admin
const isAdmin = async (req, res, next) => {

    try {

        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Token tidak valid"
            });
        }

        const { data: pengguna, error } = await supabase
            .from("pengguna")
            .select("role")
            .eq("id_user", req.user.id)
            .single();

        if (error || !pengguna) {
            return res.status(403).json({
                message: "User tidak ditemukan"
            });
        }

        if (pengguna.role !== "admin") {
            return res.status(403).json({
                message: "Akses khusus admin"
            });
        }

        next();

    } catch (err) {

        res.status(500).json({
            message: "Internal Server Error"
        });

    }
};



// ======================================
// GET semua katalog jasa
// ======================================
router.get("/", async (req, res) => {

    const { data, error } = await supabase
        .from("katalog_jasa")
        .select("*");

    if (error) {
        return res.status(400).json({
            error: error.message
        });
    }

    res.json(data || []);
});



// ======================================
// POST katalog jasa
// ======================================
router.post(
    "/",
    isAdmin,
    upload.single("gambar"),
    async (req, res) => {

        try {

            const {
                id_cabang,
                nama_layanan,
                estimasi_harga,
                deskripsi,
                status_jasa,
                garansi
            } = req.body;

            let gambar = null;

            // Upload gambar
            if (req.file) {

                const fileName =
                    `gambar/katalog_jasa_gambar/${Date.now()}-${req.file.originalname}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("teknisiku_storage")
                    .upload(fileName, req.file.buffer, {
                        contentType: req.file.mimetype
                    });

                if (uploadError) {
                    throw uploadError;
                }

                const {
                    data: publicUrlData
                } = supabase
                    .storage
                    .from("teknisiku_storage")
                    .getPublicUrl(fileName);

                gambar = publicUrlData.publicUrl;
            }

            // Simpan database
            const { data, error } = await supabase
                .from("katalog_jasa")
                .insert([
                    {
                        id_cabang,
                        nama_layanan,
                        estimasi_harga,
                        deskripsi,
                        status_jasa,
                        gambar,
                        garansi
                    }
                ])
                .select();

            if (error) {
                throw error;
            }

            res.status(201).json(data[0]);

        } catch (err) {

            res.status(400).json({
                error: err.message
            });

        }
    }
);



// ======================================
// PATCH katalog jasa
// ======================================
router.patch(
    "/:id",
    isAdmin,
    upload.single("gambar"),
    async (req, res) => {

        try {

            const { id } = req.params;

            let updates = req.body;

            delete updates.id_katalog_jasa;
            delete updates.created_at;
            delete updates.updated_at;

            // Upload gambar baru
            if (req.file) {

                const fileName =
                    `gambar/katalog_jasa_gambar/${Date.now()}-${req.file.originalname}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("teknisiku_storage")
                    .upload(fileName, req.file.buffer, {
                        contentType: req.file.mimetype
                    });

                if (uploadError) {
                    throw uploadError;
                }

                const {
                    data: publicUrlData
                } = supabase
                    .storage
                    .from("teknisiku_storage")
                    .getPublicUrl(fileName);

                updates.gambar = publicUrlData.publicUrl;
            }

            const { data, error } = await supabase
                .from("katalog_jasa")
                .update(updates)
                .eq("id_katalog_jasa", id)
                .select();

            if (error) {
                return res.status(400).json({
                    error: error.message
                });
            }

            if (!data || data.length === 0) {
                return res.status(404).json({
                    message: "Katalog jasa tidak ditemukan"
                });
            }

            res.json(data[0]);

        } catch (err) {

            res.status(500).json({
                error: err.message
            });

        }
    }
);



// ======================================
// DELETE katalog jasa
// ======================================
router.delete("/:id", isAdmin, async (req, res) => {

    const { id } = req.params;

    const { error } = await supabase
        .from("katalog_jasa")
        .delete()
        .eq("id_katalog_jasa", id);

    if (error) {
        return res.status(400).json({
            error: error.message
        });
    }

    res.json({
        message: "Katalog jasa berhasil dihapus"
    });
});

module.exports = router;