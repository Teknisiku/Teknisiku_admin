const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// GET semua detail transaksi
router.get("/", async (req, res) => {
    const { data, error } = await supabase
        .from("detail_transaksi")
        .select("*");

    if (error) {
        return res.status(500).json({
            error: error.message
        });
    }

    res.status(200).json(data);
});

// GET detail transaksi berdasarkan id_transaksi
router.get("/filter", async (req, res) => {
    const { id_transaksi } = req.query; // Mengambil dari query string

    const { data, error } = await supabase
        .from("detail_transaksi")
        .select("*")
        .eq("id_transaksi", id_transaksi); // Memfilter berdasarkan id_transaksi

    if (error) {
        return res.status(500).json({ error: error.message });
    }

    res.status(200).json(data);
});


// POST tambah detail transaksi
router.post("/", async (req, res) => {
    const {
        id_transaksi,
        id_katalog_produk,
        harga_produk,
        jumlah
    } = req.body;

    const { data, error } = await supabase
        .from("detail_transaksi")
        .insert([
            {
                id_transaksi,
                id_katalog_produk,
                harga_produk,
                jumlah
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

// PATCH update jumlah
router.patch("/:id", async (req, res) => {
    const { id } = req.params;

    const { data, error } = await supabase
        .from("detail_transaksi")
        .update({
            harga_produk: req.body.harga_produk,
            jumlah: req.body.jumlah
        })
        .eq("id_detail_transaksi", id)
        .select();

    if (error) {
        return res.status(500).json({
            error: error.message
        });
    }

    res.status(200).json(data);
});

// DELETE detail transaksi
router.delete("/:id", async (req, res) => {
    const { error } = await supabase
        .from("detail_transaksi")
        .delete()
        .eq("id_detail_transaksi", req.params.id);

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
