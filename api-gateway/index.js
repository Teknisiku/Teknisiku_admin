const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config({ path: './api-gateway/.env' });

const app = express();
app.use(cors());
app.use(express.json());

// Middleware untuk cek Token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Ambil string setelah "Bearer "

  if (!token) return res.status(401).json({ message: 'Token hilang!' });

  // Minta Supabase verifikasi token ini
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return res.status(403).json({ message: 'Token tidak valid atau kadaluarsa!' });
  }

  req.user = user; // Simpan data user ke request
  next(); // Lanjut ke rute berikutnya
};

// 1. Validasi ENV agar tidak crash diam-diam
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("❌ ERROR: Variabel .env belum lengkap!");
    process.exit(1); // Hentikan proses jika env tidak ada
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Route Utama
app.get('/', (req, res) => {
  res.send('API Gateway Teknisiku Aktif!');
});

// Route Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  console.log(`🔑 Mencoba login untuk: ${email}`); // Tambahkan log untuk debug

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log("❌ Login Gagal:", error.message);
      return res.status(401).json({ message: error.message });
    }

    console.log("✅ Login Berhasil!");
    res.json({ user: data.user, session: data.session });
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
});

// Route Fetch Profiles
app.get('/api/admin/profiles', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Jalankan server di paling bawah
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Gateway Teknisiku siap di http://localhost:${PORT}`);
});
