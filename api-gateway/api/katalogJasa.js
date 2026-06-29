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

// ============================
// Multer Upload
// ============================
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

// ============================
// GET ALL
// FIX: filter berdasarkan id_cabang (query param)
// agar teknisi hanya melihat katalog jasa milik cabangnya.
// Jika id_cabang tidak dikirim, tetap fallback ke semua data
// (berguna untuk halaman admin/owner yang butuh semua cabang).
// ============================
router.get("/", async (req, res) => {

    try {
        const { id_cabang, page, limit } = req.query;
        const isPaginated = !!page;

        let query = supabase
            .from("katalog_jasa")
            .select("*", { count: "exact" });

        if (id_cabang) {
            query = query.eq("id_cabang", id_cabang);
        }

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
            res.status(200).json(data);
        }

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }
});

// ============================
// GET AVERAGE PRICE
// ============================
router.get("/:id/average-price", async (req, res) => {
    try {
        const { id } = req.params;
        const { id_cabang } = req.query;

        const { data, error } = await supabase
            .from("layanan_servis")
            .select("harga_jasa, transaksi!inner(id_cabang)")
            .eq("id_katalog_jasa", id)
            .eq("transaksi.id_cabang", id_cabang);

        if (error) throw error;

        console.log("DEBUG average-price id:", id, "id_cabang:", id_cabang, "data:", JSON.stringify(data));

        if (!data || data.length === 0) {
            return res.status(200).json({ average_price: null });
        }

        let sum = 0;
        data.forEach(item => {
            sum += Number(item.harga_jasa || 0);
        });
        const avg = sum / data.length;

        res.status(200).json({ average_price: avg, debug_data: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ============================
// POST
// ============================
router.post(
    "/",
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

            // upload gambar
            if (req.file) {

                const fileName =
                    `gambar/katalog_jasa_gambar/${Date.now()}-${req.file.originalname}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("teknisiku_storage")
                    .upload(fileName, req.file.buffer, {
                        contentType: req.file.mimetype,
                        upsert: true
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

            if (error) throw error;

            res.status(201).json(data[0]);

        } catch (err) {

            res.status(400).json({
                error: err.message
            });

        }
    }
);

// ============================
// PATCH
// ============================
router.patch(
    "/:id",
    upload.single("gambar"),
    async (req, res) => {

        try {

            const { id } = req.params;

            let updates = {};

            // field text
            if (req.body.nama_layanan) {
                updates.nama_layanan = req.body.nama_layanan;
            }

            if (req.body.estimasi_harga) {
                updates.estimasi_harga = req.body.estimasi_harga;
            }

            if (req.body.deskripsi) {
                updates.deskripsi = req.body.deskripsi;
            }

            if (req.body.status_jasa) {
                updates.status_jasa = req.body.status_jasa;
            }

            if (req.body.garansi) {
                updates.garansi = req.body.garansi;
            }

            // upload gambar baru
            if (req.file) {

                const fileName =
                    `gambar/katalog_jasa_gambar/${Date.now()}-${req.file.originalname}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("teknisiku_storage")
                    .upload(fileName, req.file.buffer, {
                        contentType: req.file.mimetype,
                        upsert: true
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

            if (error) throw error;

            res.status(200).json(data[0]);

        } catch (err) {

            res.status(500).json({
                error: err.message
            });

        }
    }
);

// ============================
// DELETE
// ============================
router.delete("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const { error } = await supabase
            .from("katalog_jasa")
            .delete()
            .eq("id_katalog_jasa", id);

        if (error) throw error;

        res.status(200).json({
            message: "Katalog jasa berhasil dihapus"
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }
});

module.exports = router;