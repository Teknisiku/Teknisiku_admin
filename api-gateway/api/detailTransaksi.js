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
    const { id_transaksi } = req.query;

    const { data: jasa, error: err1 } = await supabase
        .from("layanan_servis")
        .select(`harga_jasa, is_verify, katalog_jasa (nama_layanan)`)
        .eq("id_transaksi", id_transaksi);

    const { data: produk, error: err2 } = await supabase
        .from("detail_transaksi")
        .select(`harga_produk, jumlah, is_verify, katalog_produk (nama_produk)`)
        .eq("id_transaksi", id_transaksi);

    if (err1 || err2) return res.status(500).json({ error: "Gagal ambil data" });

    // Gabungkan data
    const combinedData = [
        ...jasa.map(item => ({ nama: item.katalog_jasa?.nama_layanan, harga: item.harga_jasa, tipe: 'jasa', is_verify: item.is_verify })),
        ...produk.map(item => ({ nama: item.katalog_produk?.nama_produk, harga: item.harga_produk * item.jumlah, tipe: 'produk', is_verify: item.is_verify }))
    ];

    // PENTING: Kirim sebagai object agar mudah dibaca Flutter
    res.status(200).json({ detail_list: combinedData });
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
