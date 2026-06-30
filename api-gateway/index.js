const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const express = require('express');
const authenticateToken = require('./auth/authMiddleware');
const app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import Route
const authRoutes = require('./api/auth');
const userRoutes = require('./api/users');
const deviceRoutes = require('./api/devices');
const katalogJasaRoutes = require('./api/katalogJasa'); 
const layananServisRoutes = require('./api/layananServis');
const detailTransaksiRoutes = require('./api/detailTransaksi');
const katalogProdukRoutes = require('./api/katalogProduk');
const katalogProdukGambarRoutes = require('./api/katalog_produk_gambar'); // ◄ BARU: Import file sub-gambar
const tokoRouter = require('./api/toko');
const platformKategoriRoute = require('./api/platform-kategori');
const tokoPlatformRoute = require('./api/toko-platform');
const gambarKonsultasiRoute = require('./api/gambarKonsultasi');

const teknisiRoute = require("./api/teknisi");
const transaksiRoute = require("./api/transaksi");
const cabangRoute = require('./api/cabang');
const jamOperasionalRoutes = require("./api/jam_operasional");
const laporanRoute = require("./api/laporan");
const notifikasiRoute = require("./api/notifikasi");
const transaksiTeknisiRoute = require("./api/transaksi_teknisi");
const pembayaranRoute = require("./api/pembayaran");

// Gunakan Route
app.use('/api/auth', authRoutes);  // Semua di auth.js akan diawali /api/auth
app.use('/api/admin', authenticateToken, userRoutes); // Semua di users.js akan diawali /api/admin
app.use('/api/perangkat', authenticateToken, deviceRoutes);
app.use('/api/katalog-jasa', authenticateToken, katalogJasaRoutes);
app.use('/api/layanan-servis', authenticateToken, layananServisRoutes);
app.use('/api/detail-transaksi', authenticateToken, detailTransaksiRoutes);
app.use('/api/katalog-produk', authenticateToken, katalogProdukRoutes);
app.use('/api/katalog-produk-gambar', authenticateToken, katalogProdukGambarRoutes); // ◄ BARU: Endpoint untuk katalog produk gambar
app.use('/api/toko', tokoRouter);
app.use('/api/platform-kategori', platformKategoriRoute);
app.use('/api/toko-platform', tokoPlatformRoute);
app.use('/api/gambar-konsultasi', authenticateToken, gambarKonsultasiRoute);

app.use('/api/user', authenticateToken, userRoutes);
app.use("/api/teknisi", teknisiRoute);
app.use("/api/transaksi", authenticateToken, transaksiRoute);
app.use("/api/transaksi-teknisi", authenticateToken, transaksiTeknisiRoute);

// logic pembayaran: notification public, sisanya private
app.use("/api/pembayaran", (req, res, next) => {
    console.log(`[PAYMENT ROUTE] Hit: ${req.method} ${req.path}`);
    // req.path di sini adalah bagian setelah /api/pembayaran
    if (req.path === "/notification" || req.path === "/notification/") {
        return next(); // Lewati authenticateToken
    }
    return authenticateToken(req, res, next);
}, pembayaranRoute);

app.use('/api/cabang', cabangRoute);
app.use("/api/jam_operasional", jamOperasionalRoutes);
app.use("/api/laporan", authenticateToken, laporanRoute);
app.use("/api/notifikasi", notifikasiRoute.router);

// Menggunakan '0.0.0.0' agar Express menerima koneksi dari IP mana pun (termasuk emulator)
app.listen(3000, '0.0.0.0', () => {
    console.log('🚀 Gateway Teknisiku Berjalan di Port 3000');
});