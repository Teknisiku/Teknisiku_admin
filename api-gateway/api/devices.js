const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

// Inisialisasi Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * MIDDLEWARE: Authenticate Token
 * Pastikan Header di Postman:
 * Authorization: Bearer <token_anda>
 */
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token hilang!' });

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return res.status(403).json({ message: 'Token tidak valid!' });

    req.user = user;
    next();
};

/**
 * ROUTE: Create New Device
 * METHOD: POST
 * URL: /api/perangkat
 *
 * FORMAT JSON BODY (Copy-paste ke Postman):
 * {
 *   "nama": "Laptop Lenovo Legion",
 *   "deskripsi": "Keyboard mati sebagian",
 *   "merk": "Lenovo",
 *   "model": "Legion 5 15ACH6H",
 *   "serial_number": "LNV12345678",
 *   "foto_perangkat": "link_foto_opsional.jpg"
 * }
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { nama, deskripsi, merk, model, serial_number, foto_perangkat } = req.body;

        const { data, error } = await supabase
            .from('perangkat')
            .insert([
                {
                    user_id: req.user.id, // Relasi otomatis ke user yang login
                    nama,
                    deskripsi,
                    merk,
                    model,
                    serial_number,
                    foto_perangkat,
                    status: 'menunggu'
                }
            ])
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * ROUTE: Get All My Devices
 * METHOD: GET
 * URL: /api/perangkat
 * Deskripsi: Melihat semua perangkat yang didaftarkan oleh user yang sedang login.
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('perangkat')
            .select('*')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * ROUTE: Update Device Data
 * METHOD: PUT
 * URL: /api/perangkat/:id
 * Contoh: /api/perangkat/652f1e2a...
 *
 * FORMAT JSON BODY:
 * {
 *   "nama": "Laptop Lenovo Legion (Updated)",
 *   "status": "proses",
 *   "deskripsi": "Sudah dibongkar, perlu ganti switch keyboard"
 * }
 */
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { nama, deskripsi, merk, model, status } = req.body;

        const { data, error } = await supabase
            .from('perangkat')
            .update({ nama, deskripsi, merk, model, status, updated_at: new Date() })
            .eq('id_perangkat', req.params.id)
            .eq('user_id', req.user.id) // Pastikan hanya bisa update milik sendiri
            .select();

        if (error) throw error;
        res.json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * ROUTE: Delete Device
 * METHOD: DELETE
 * URL: /api/perangkat/:id
 * Deskripsi: Menghapus perangkat secara permanen.
 */
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const { error } = await supabase
            .from('perangkat')
            .delete()
            .eq('id_perangkat', req.params.id)
            .eq('user_id', req.user.id); // Security check

        if (error) throw error;
        res.json({ message: 'Perangkat berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
