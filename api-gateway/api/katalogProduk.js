const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// GET semua katalog produk
router.get("/", async (req, res) => {

    const { data, error } = await supabase
        .from("katalog_produk")
        .select("*");

    if (error) {
        return res.status(500).json({
            error: error.message
        });
    }

    res.status(200).json(data);
});

// POST tambah katalog produk
router.post("/", async (req, res) => {

    const {
        id_cabang,
        nama_produk,
        deskripsi,
        estimasi_harga,
        stok,
        status_produk,
        gambar,
        garansi
    } = req.body;

    const { data, error } = await supabase
        .from("katalog_produk")
        .insert([
            {
                id_cabang,
                nama_produk,
                deskripsi,
                estimasi_harga,
                stok,
                status_produk,
                gambar,
                garansi
            }
        ])
        .select();

    if (error) {
        return res.status(500).json({
            error: error.message
        });
    }

    res.status(201).json(data);
});

// PATCH update katalog produk
router.patch("/:id", async (req, res) => {

    const { id } = req.params;

    const { data, error } = await supabase
        .from("katalog_produk")
        .update(req.body)
        .eq("id_katalog_produk", id)
        .select();

    if (error) {
        return res.status(500).json({
            error: error.message
        });
    }

    res.status(200).json(data);
});

// DELETE katalog produk
router.delete("/:id", async (req, res) => {

    const { id } = req.params;

    const { error } = await supabase
        .from("katalog_produk")
        .delete()
        .eq("id_katalog_produk", id);

    if (error) {
        return res.status(500).json({
            error: error.message
        });
    }

    res.status(200).json({
        message: "Data berhasil dihapus"
    });
});

module.exports = router;