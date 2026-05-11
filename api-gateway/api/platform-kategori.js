const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

// Inisialisasi Supabase menggunakan variabel dari .env
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * GET: List semua kategori platform
 * Endpoint: /api/platform-kategori
 */
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('platform_kategori')
            .select('*');

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * GET: Detail satu kategori berdasarkan ID
 * Endpoint: /api/platform-kategori/:id
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabase
            .from('platform_kategori')
            .select('*')
            .eq('id_platform', id)
            .single();

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(404).json({ message: "Kategori tidak ditemukan" });
    }
});

/**
 * POST: Tambah kategori platform baru
 * Endpoint: /api/platform-kategori
 */
router.post('/', async (req, res) => {
    try {
        const { nama_platform } = req.body;

        const { data, error } = await supabase
            .from('platform_kategori')
            .insert([{ 
                nama_platform: nama_platform 
            }])
            .select();

        if (error) throw error;
        res.status(201).json({
            message: "Kategori berhasil ditambahkan",
            data: data[0]
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * PATCH: Update nama kategori platform
 * Endpoint: /api/platform-kategori/:id
 */
router.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nama_platform } = req.body;

        const { data, error } = await supabase
            .from('platform_kategori')
            .update({ nama_platform: nama_platform })
            .eq('id_platform', id)
            .select();

        if (error) throw error;
        res.status(200).json({
            message: "Kategori berhasil diperbarui",
            data: data[0]
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * DELETE: Hapus kategori platform
 * Endpoint: /api/platform-kategori/:id
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase
            .from('platform_kategori')
            .delete()
            .eq('id_platform', id);

        if (error) throw error;
        res.status(200).json({ message: "Kategori berhasil dihapus" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;