const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

// Inisialisasi Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * MIDDLEWARE: Satpam untuk mengecek Token
 * Ini akan memastikan hanya user yang login yang bisa akses data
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
 * ROUTE: Ambil semua profil user
 * URL: GET /api/admin/profiles (karena di index.js dipanggil pakai prefix /api/admin)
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
 * ROUTE: Ambil detail satu profil berdasarkan ID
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

module.exports = router;
