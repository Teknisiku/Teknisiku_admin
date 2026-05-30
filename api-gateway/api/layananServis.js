const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// [GET] Semua layanan servis
router.get("/", async (req, res) => {
    const { data, error } = await supabase
        .from("layanan_servis")
        .select("*");

    if (error) {
        return res.status(400).json({
            error: error.message,
        });
    }

    res.json(data || []);
});

// [POST] Tambah layanan servis
router.post("/", async (req, res) => {
    try {
        const {
            id_transaksi,
            id_katalog_jasa,
            harga_jasa,
        } = req.body;

        const { data, error } = await supabase
            .from("layanan_servis")
            .insert([
                {
                    id_transaksi,
                    id_katalog_jasa,
                    harga_jasa,
                },
            ])
            .select();

        if (error) throw error;

        res.status(201).json(data[0]);
    } catch (err) {
        res.status(400).json({
            error: err.message,
        });
    }
});

// [PATCH] Update layanan servis
router.patch("/:id", async (req, res) => {
    const { id } = req.params;

    let updates = req.body;

    delete updates.id_layanan_servis;
    delete updates.created_at;
    delete updates.updated_at;

    try {
        const { data, error } = await supabase
            .from("layanan_servis")
            .update(updates)
            .eq("id_layanan_servis", id)
            .select();

        if (error) {
            return res.status(400).json({
                error: error.message,
            });
        }

        if (!data || data.length === 0) {
            return res.status(404).json({
                message: "Layanan servis tidak ditemukan",
            });
        }

        res.json(data[0]);
    } catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
        });
    }
});

// [DELETE] Hapus layanan servis
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    const { error } = await supabase
        .from("layanan_servis")
        .delete()
        .eq("id_layanan_servis", id);

    if (error) {
        return res.status(400).json({
            error: error.message,
        });
    }

    res.json({
        message: "Layanan servis berhasil dihapus",
    });
});

module.exports = router;