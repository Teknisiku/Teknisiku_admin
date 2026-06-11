const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ======================================================================
// GET: Mengambil semua sub-gambar berdasarkan ID Produk tertentu
// URL: /api/katalog-produk-gambar/produk/:id_katalog_produk
// ======================================================================
router.get("/produk/:id_katalog_produk", async (req, res) => {
    const { id_katalog_produk } = req.params;

    try {
        const { data, error } = await supabase
            .from("katalog_produk_gambar")
            .select("id, id_katalog_produk, url_gambar, created_at")
            .eq("id_katalog_produk", id_katalog_produk);

        if (error) throw error;

        res.json({
            status: true,
            data: data || []
        });
    } catch (err) {
        res.status(400).json({
            status: false,
            error: err.message
        });
    }
});

// ======================================================================
// DELETE: Menghapus SATU gambar spesifik berdasarkan ID sub-gambar itu sendiri
// URL: /api/katalog-produk-gambar/:id
// ======================================================================
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        // 1. Cari tahu dulu URL gambarnya di database sebelum dihapus
        const { data: gambarInfo, error: fetchError } = await supabase
            .from("katalog_produk_gambar")
            .select("url_gambar")
            .eq("id", id)
            .single();

        if (fetchError || !gambarInfo) {
            return res.status(404).json({
                status: false,
                message: "Data gambar tidak ditemukan di database."
            });
        }

        // 2. Hapus baris data gambar dari tabel katalog_produk_gambar
        const { error: deleteDbError } = await supabase
            .from("katalog_produk_gambar")
            .delete()
            .eq("id", id);

        if (deleteDbError) throw deleteDbError;

        // 3. (Opsional namun disarankan) Hapus file fisik dari Supabase Storage jika diperlukan
        // Kita perlu mengekstrak nama file dari URL full Supabase Storage kamu
        try {
            const urlParts = gambarInfo.url_gambar.split("/public/teknisiku_storage/");
            if (urlParts.length > 1) {
                const filePathInStorage = urlParts[1]; // Mengambil path 'gambar/katalog_produk_gambar/xxx.jpg'
                
                await supabase
                    .storage
                    .from("teknisiku_storage")
                    .remove([filePathInStorage]);
            }
        } catch (storageErr) {
            console.error("Gagal menghapus file fisik di storage (tetap lanjut):", storageErr.message);
        }

        res.json({
            status: true,
            message: "Gambar berhasil dihapus dari database dan storage"
        });

    } catch (err) {
        res.status(400).json({
            status: false,
            error: err.message
        });
    }
});

module.exports = router;