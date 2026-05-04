const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Pastikan .env dimuat paling awal
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// --- Endpoint Login tetap sama ---
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return res.status(401).json({ message: error.message });

  const { data: profile } = await supabase
    .from('pengguna')
    .select('*')
    .eq('id_user', data.user.id)
    .single();

  res.json({
    token: data.session.access_token,
    user: profile
  });
});

// --- Endpoint Admin ---
router.get('/admin/pengguna', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) throw new Error("Token tidak valid");

        // Gunakan .maybeSingle() agar tidak error jika data tidak ditemukan
        const { data: adminCheck } = await supabase
            .from('pengguna')
            .select('role')
            .eq('id_user', user.id)
            .maybeSingle();

        if (!adminCheck || adminCheck.role !== 'admin') {
            return res.status(403).json({ message: "Akses ditolak! Anda bukan admin." });
        }

        const { data: semuaPengguna, error } = await supabase
            .from('pengguna')
            .select('*');

        if (error) throw error;
        res.status(200).json(semuaPengguna);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
