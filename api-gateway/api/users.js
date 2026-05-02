const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

// Inisialisasi Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * MIDDLEWARE: Authenticate Token
 * Tugas: Mengecek apakah token di Header valid atau tidak.
 * Header yang dibutuhkan:
 * Key: Authorization
 * Value: Bearer <access_token_dari_login>
 */

const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token hilang, silakan login!' });

    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
        return res.status(403).json({ message: 'Sesi habis atau token tidak valid!' });
    }

    req.user = user;
    next();
};

/**
 * ROUTE: Get All Profiles
 * METHOD: GET
 * URL: /api/admin/profiles
 * Deskripsi: Mengambil semua data dari tabel 'profiles'.
 * Response: [ {id, nama, email, ...}, ... ]
 */
router.get('/profiles', authenticateToken, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*');

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * ROUTE: Get Detail Profile by ID
 * METHOD: GET
 * URL: /api/admin/profiles/:id
 * Contoh: /api/admin/profiles/780c7...
 * Deskripsi: Mengambil data satu user spesifik berdasarkan UUID.
 */
router.get('/profiles/:id', authenticateToken, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * ROUTE: Get My Devices
 * METHOD: GET
 * URL: /api/admin/devices
 * Deskripsi: Mengambil daftar perangkat milik user yang sedang login (berdasarkan token).
 *
 * Contoh JSON Response:
 * [
 *   {
 *     "id_perangkat": "uuid-123",
 *     "user_id": "uuid-user-kamu",
 *     "nama": "Macbook Pro",
 *     "merk": "Apple",
 *     "status": "menunggu"
 *   }
 * ]
 */
router.get('/devices', authenticateToken, async (req, res) => {
    try {
        // req.user.id didapat dari middleware authenticateToken (auth.getUser)
        const { data, error } = await supabase
            .from('perangkat')
            .select('*')
            .eq('user_id', req.user.id);

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
