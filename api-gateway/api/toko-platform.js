const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// GET: List semua relasi toko dan platform
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("toko_platform")
            .select(`
                id_toko_platform,
                id_toko,
                id_platform,
                created_at
            `);
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Hubungkan toko ke platform baru
router.post("/", async (req, res) => {
    try {
        const { id_toko, id_platform } = req.body;
        const { data, error } = await supabase
            .from("toko_platform")
            .insert([{ id_toko, id_platform }])
            .select();
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH: Update relasi (ganti platform)
router.patch("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { id_platform } = req.body;
        const { data, error } = await supabase
            .from("toko_platform")
            .update({ id_platform })
            .eq("id_toko_platform", id)
            .select();
        if (error) throw error;
        res.status(200).json(data[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE: Putus koneksi platform dari toko
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase
            .from("toko_platform")
            .delete()
            .eq("id_toko_platform", id);
        if (error) throw error;
        res.status(200).json({ message: "Relasi berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;