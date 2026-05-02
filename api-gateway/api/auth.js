const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

// Inisialisasi Supabase menggunakan variable environment
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

/**
 * ROUTE: Login User
 * METHOD: POST
 * URL: /api/auth/login
 *
 * FORMAT JSON BODY (Copy-paste ke Postman):
 * {
 *   "email": "user@example.com",
 *   "password": "password123"
 * }
 *
 * NOTE: Ambil 'access_token' dari response untuk digunakan di Header rute lain!
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email dan password wajib diisi!' });
        }

        // Proses autentikasi ke Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;

        // Kirim data user dan session (termasuk access_token) ke Laravel
        res.status(200).json(data);
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
});

/**
 * ROUTE: Register User Baru
 * METHOD: POST
 * URL: /api/auth/register
 *
 * FORMAT JSON BODY:
 * {
 *   "email": "user_baru@gmail.com",
 *   "password": "password123",
 *   "nama": "Nama Lengkap User"
 * }
 */
router.post('/register', async (req, res) => {
    try {
        const { email, password, nama } = req.body;

        // 1. Daftarkan akun di Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) throw authError;

        // 2. Jika ada metadata tambahan (seperti nama), masukkan ke tabel 'profiles'
        if (authData.user) {
            const { error: profileError } = await supabase
                .from('profiles')
                .insert([
                    { id: authData.user.id, nama: nama, email: email }
                ]);

            if (profileError) throw profileError;
        }

        res.status(201).json({ message: 'Registrasi berhasil!', user: authData.user });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * ROUTE: Logout
 * METHOD: POST
 * URL: /api/auth/logout
 * Deskripsi: Menghapus session di sisi Supabase.
 */
router.post('/logout', async (req, res) => {
    const { error } = await supabase.auth.signOut();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: 'Berhasil logout' });
});

module.exports = router;
