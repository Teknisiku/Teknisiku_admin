

🛠️ TeknisiKu - Project Setup Guide
===================================

Project **TeknisiKu** menggunakan arsitektur _Hybrid_:

*   **Laravel (Dashboard Admin):** Mengelola UI dan dokumentasi API via Scramble.
*   **Express.js (API Gateway):** Jembatan utama untuk mengolah data ke database Supabase.

* * *

📋 Prasyarat Sistem (Prerequisites)
-----------------------------------

Pastikan perangkat kamu sudah terinstall:

*   **PHP:** minimal versi **8.2** (Rekomendasi 8.3).
*   **Composer:** Versi terbaru untuk paket PHP.
*   **Node.js:** minimal versi **18.x** (LTS).
*   **NPM:** Bawaan Node.js.
*   **Database Lokal:** SQLite atau MySQL (untuk manajemen session Laravel).

* * *

🚀 Langkah Instalasi
--------------------

### 1\. Clone Repository

    git clone https://github.com/Riko/TeknisiKu.git
    cd TeknisiKu

### 2\. Setup Backend Laravel (Admin & Scramble Docs)

Masuk ke direktori dashboard Laravel:

    cd admin-dashboard
    
    # Install dependencies
    composer install
    npm install
    
    # Konfigurasi Environment
    cp .env.example .env
    php artisan key:generate

PENTING: Buka file .env, pastikan DB\_CONNECTION diset ke sqlite agar fitur session dan Scramble berjalan lancar.

### 3\. Setup API Gateway (Express.js)

Masuk ke direktori Express:

    cd ../api-gateway
    
    # Install dependencies
    npm install
    
    # Konfigurasi Environment
    cp .env.example .env

PENTING: Isi file .env di folder ini dengan SUPABASE\_URL dan SUPABASE\_SERVICE\_ROLE\_KEY dari project Supabase kita.

* * *

🏗️ Menjalankan Program (Double-Run)
------------------------------------

Kamu wajib membuka **dua terminal** secara bersamaan:

### Terminal 1: Laravel Dashboard & Scramble API

    php artisan migrate
    php artisan optimize:clear
    php artisan serve

*   **Akses Web:** [http://127.0.0.1:8000/login](http://127.0.0.1:8000/login)
*   **API Docs (Scramble):** [http://127.0.0.1:8000/docs/api](http://127.0.0.1:8000/docs/api)

### Terminal 2: Express.js API Gateway

    node index.js
    # atau
    npm run dev

**Running on:** http://localhost:3000

* * *

🛠️ Cara Testing API (Scramble/Postman)
---------------------------------------

Aplikasi menggunakan **Bearer Token** untuk keamanan:

1.  **Dapatkan Token:** Lakukan request `POST` ke `/api/login` di Scramble atau Postman.
2.  **Copy Token:** Ambil nilai `access_token` dari JSON response.
3.  **Authorize di Scramble:** Klik tombol **Authorize** (ikon gembok) di pojok kanan atas UI dokumentasi, lalu paste tokennya.
4.  **Authorize di Postman:** Klik tab **Authorization**, pilih **Bearer Token**, dan paste tokennya di sana.
5.  **Test Endpoint:** Sekarang kamu bisa mencoba endpoint seperti `/api/admin/profiles` atau `/api/devices`.

* * *

Troubleshooting:

Jika muncul error _"Session store not set"_, jalankan perintah: `php artisan optimize:clear` di terminal Laravel.
