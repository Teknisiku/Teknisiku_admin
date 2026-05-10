const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const express = require('express');
const authenticateToken = require('./auth/authMiddleware');
const app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());


// Import Route
const authRoutes = require('./api/auth');
const userRoutes = require('./api/users');
const deviceRoutes = require('./api/devices');
const katalogJasaRoutes = require('./api/katalogJasa');
const layananServisRoutes = require('./api/layananServis');
const detailTransaksiRoutes = require('./api/detailTransaksi');
const katalogProdukRoutes = require('./api/katalogProduk');


// Gunakan Route
app.use('/api/auth', authRoutes);  // Semua di auth.js akan diawali /api/auth
app.use('/api/admin', authenticateToken, userRoutes); // Semua di users.js akan diawali /api/admin // Semua di katalogJasa.js akan diawali /api/katalog-jasa
app.use('/api/perangkat', authenticateToken, deviceRoutes);
app.use('/api/katalog-jasa', authenticateToken, katalogJasaRoutes);
app.use('/api/layanan-servis', authenticateToken, layananServisRoutes);
app.use('/api/detail-transaksi', authenticateToken, detailTransaksiRoutes);
app.use('/api/katalog-produk', authenticateToken, katalogProdukRoutes);


// Menggunakan '0.0.0.0' agar Express menerima koneksi dari IP mana pun (termasuk emulator)
app.listen(3000, '0.0.0.0', () => {
    console.log('🚀 Gateway Teknisiku Berjalan di Port 3000');
});
