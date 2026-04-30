const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Route Utama (Tadi ini sudah berhasil)
app.get('/', (req, res) => {
  res.send('API Gateway Teknisiku Aktif!');
});

// Route Profile (PASTIKAN PENULISANNYA PERSIS SEPERTI INI)
app.get('/api/admin/profiles', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles') // Pastikan nama tabel di Supabase adalah 'profiles'
      .select('*');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
