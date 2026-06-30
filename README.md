# 🛠️ TeknisiKu - Admin Dashboard & API Gateway

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/Inertia.js-9553E9?style=for-the-badge&logo=Inertia&logoColor=white" alt="Inertia.js">
  <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express.js">
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
</p>

## 📖 Tentang Proyek

**TeknisiKu Admin Dashboard** adalah pusat kendali dan manajemen untuk platform **TeknisiKu**. Aplikasi ini dirancang untuk memonitor aktivitas pengguna, mengelola data teknisi, toko servis, serta memantau transaksi dan pengajuan secara _real-time_.

Proyek ini menggunakan arsitektur **Hybrid**:
1. **Laravel + React (Inertia.js):** Menangani UI Admin Dashboard secara responsif (SPA) serta menyediakan auto-dokumentasi API via **Scramble**.
2. **Express.js (API Gateway):** Berperan sebagai _middleware_ dan jembatan utama komunikasi data dari aplikasi mobile/web ke database **Supabase**.

---

## ✨ Fitur Utama
- 📊 **Dashboard Interaktif**: Statistik pengguna dan transaksi real-time.
- 👥 **Manajemen Pengguna**: Kelola Admin, Owner, Teknisi, dan User reguler.
- 🏪 **Manajemen Toko & Pengajuan**: Verifikasi dan pengaturan data toko servis.
- 🔐 **Autentikasi Aman**: Integrasi Bearer Token (JWT/Session).
- 📚 **Dokumentasi API Otomatis**: Digenerate secara dinamis menggunakan Laravel Scramble.

---

## 📋 Prasyarat Sistem (Prerequisites)

Pastikan sistem operasi Anda telah menginstal perangkat lunak berikut:
- **PHP:** Minimal versi **8.3.x**
- **Composer:** Versi terbaru.
- **Node.js:** Minimal versi **22.x** (LTS).
- **NPM:** Bawaan dari instalasi Node.js.
- **Database:** SQLite (Default untuk session Laravel) atau MySQL.

---

## 🚀 Panduan Instalasi (Setup Guide)

### 1. Clone Repository
```bash
git clone https://github.com/Riko/TeknisiKu.git
cd TeknisiKu/TeknisiKu-web/admin-dashboard
```

### 2. Setup Dashboard Laravel (Frontend & Backend)
Instal dependensi PHP dan Node.js untuk Laravel dan React:
```bash
# Install PHP dependencies
composer install

# Install Node dependencies (React, Vite, Tailwind, dll)
npm install
```

Konfigurasi _Environment_ Laravel:
```bash
cp .env.example .env
php artisan key:generate
```
> **⚠️ PENTING:** Buka file `.env` dan pastikan konfigurasi database sudah benar. Sangat disarankan mengatur `DB_CONNECTION=sqlite` agar manajemen _session_ dan fitur dokumentasi Scramble berjalan dengan mulus tanpa setup database tambahan.
> Jika menggunakan SQLite, jalankan `touch database/database.sqlite` (Windows: buat file kosong `database.sqlite` di folder `database/`).

### 3. Setup API Gateway (Express.js)
Masuk ke direktori `api-gateway` dan konfigurasi environment:
```bash
cd api-gateway
npm install
cp .env.example .env
```
> **⚠️ PENTING:** Buka file `.env` di dalam folder `api-gateway`. Anda **wajib** mengisi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` dengan kredensial dari project Supabase TeknisiKu.

---

## 🏗️ Menjalankan Program (Development Mode)

Aplikasi ini membutuhkan **dua terminal** yang berjalan secara bersamaan karena melibatkan Laravel Server dan Node.js/Vite Server.

### Terminal 1: Laravel Backend & Scramble API
Buka terminal di _root folder_ `admin-dashboard`:
```bash
php artisan migrate
php artisan optimize:clear
php artisan serve
```
- **Akses Web Admin:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- **API Docs (Scramble):** [http://127.0.0.1:8000/docs/api](http://127.0.0.1:8000/docs/api)

### Terminal 2: Frontend Vite & API Gateway
Buka terminal baru di _root folder_ `admin-dashboard` (TIDAK perlu masuk ke folder `api-gateway`):
```bash
npm run dev
```
> **Catatan:** Perintah `npm run dev` telah dikonfigurasi menggunakan `concurrently` untuk menjalankan **Vite** (untuk hot-reload React) dan **Express API Gateway** (`node api-gateway/index.js`) secara bersamaan.
- **API Gateway Running on:** `http://localhost:3000`

---

## 🛠️ Panduan Testing API (Scramble & Postman)

Aplikasi menggunakan sistem autentikasi **Bearer Token**.

1. **Dapatkan Token:** Lakukan _request_ `POST` ke endpoint `/api/login` melalui web atau Postman.
2. **Copy Token:** Ambil _value_ `access_token` dari respons JSON yang dikembalikan.
3. **Otorisasi di Scramble:** 
   - Buka dokumentasi Scramble (`/docs/api`).
   - Klik ikon **Gembok (Authorize)** di pojok kanan atas.
   - _Paste_ token ke dalam kolom yang tersedia.
4. **Otorisasi di Postman:** 
   - Pilih tab **Authorization** pada _request_ Anda.
   - Ubah tipe menjadi **Bearer Token** dan masukkan token.
5. **Mulai Testing:** Endpoint privat (seperti `/api/admin/users`) sekarang dapat diakses.

---

## 📁 Struktur Folder Utama
```text
admin-dashboard/
├── api-gateway/      # 🚀 Express.js backend penghubung ke Supabase
├── app/              # 🧠 Logika backend Laravel (Controllers, Models)
├── database/         # 🗄️ Migrasi database & file SQLite
├── public/           # 🌍 Aset statis & entry point index.php
├── resources/
│   ├── css/          # 🎨 Tailwind CSS styles
│   └── js/           # ⚛️ Komponen React, Pages (Inertia.js), & konfigurasi web
├── routes/           # 🛣️ Definisi rute web.php & api.php
├── .env              # ⚙️ Konfigurasi environment (Laravel)
├── package.json      # 📦 Dependensi NPM (React, Vite, dll) & Scripts
└── vite.config.js    # ⚡ Konfigurasi build tools Vite
```

---

## 🆘 Troubleshooting

- **Error: "Session store not set" / "Route not found" di Scramble:**
  Jalankan perintah berikut pada terminal Laravel untuk membersihkan cache rute dan config:
  ```bash
  php artisan optimize:clear
  ```
- **Error: Gateway / Vite tidak berjalan / Port sudah terpakai:**
  Pastikan tidak ada aplikasi lain yang menggunakan port `3000` (Gateway), `5173` (Vite), atau `8000` (Laravel).
- **Error: Token Expired / Unauthorized:**
  Silakan login ulang untuk men-_generate_ token JWT baru.
