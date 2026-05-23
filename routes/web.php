<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TokoAdminController;
use App\Http\Controllers\CabangTokoAdminController;


// --- Halaman Utama ---
Route::get('/', function () {
    return Inertia::render('Welcome');
});

// --- Rute Autentikasi ---
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// --- Rute Khusus Admin ---
Route::middleware(['admin.only'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        // Dashboard Admin
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // ====== MANAJEMEN PENGGUNA (4 TAB) ======
        Route::get('/pengguna/admin',   [UserController::class, 'indexAdmin'])->name('pengguna.admin');
        Route::get('/pengguna/user',    [UserController::class, 'indexUser'])->name('pengguna.user');
        Route::get('/pengguna/teknisi', [UserController::class, 'indexTeknisi'])->name('pengguna.teknisi');
        Route::get('/pengguna/owner',   [UserController::class, 'indexOwner'])->name('pengguna.owner');

        // ====== DETAIL PERANGKAT MILIK USER ======
        Route::get('/pengguna/user/{userId}/perangkat', [DeviceController::class, 'devicesByUser'])
            ->name('pengguna.user.perangkat');

        // ====== DETAIL TEKNISI ======
        Route::get('/pengguna/teknisi/{userId}/detail', [UserController::class, 'detailTeknisi'])
            ->name('pengguna.teknisi.detail');

        // ====== DETAIL OWNER ======
        Route::get('/pengguna/owner/{ownerId}/detail', [UserController::class, 'detailOwner'])
            ->name('pengguna.owner.detail');

        // ====== MANAJEMEN TOKO & PENGAJUAN ======
        Route::get('/pengajuan', function () {
            return Inertia::render('pengajuan', [
                'user' => session('admin'),
            ]);
        })->name('pengajuan');

        Route::get('/daftartoko', function () {
            return Inertia::render('daftartoko', [
                'user' => session('admin'),
            ]);
        })->name('daftartoko');

        Route::get('/daftartoko', [TokoAdminController::class, 'index'])->name('daftartoko');
        Route::get('/cabangtoko', [CabangTokoAdminController::class, 'index'])->name('cabangtoko');

        //TokoAdminController::class, 'index'])->name('daftartoko');

        // Route::get('/cabangtoko', function (
        //     \Illuminate\Http\Request $request,
        //     \App\Http\Controllers\CabangTokoAdminController $controller
        // ) {

        //     // Jalankan controller agar API dipanggil
        //     return $controller->index($request);

        // })->name('cabangtoko');

        // Halaman Pengaturan
        Route::get('/pengaturan', function () {
            return Inertia::render('pengaturan', [
                'user' => session('admin'),
            ]);
        })->name('pengaturan');

        // Route untuk menangani update data dari halaman pengaturan
        Route::post('/update-profile', [UserController::class, 'updateProfile']);
        Route::post('/delete-profile-picture', [UserController::class, 'deleteProfilePicture']);
        Route::post('/change-password', [UserController::class, 'changePassword']);

        Route::get('cabangtoko/detail', function () {
            return Inertia::render('cabangtokodetail', [
                'cabang' => [
                    'nama' => "Jakarta Service Center - Tebet",
                    'id_toko' => '1234567890',
                    'alamat' => "Jl. Tebet Raya No. 10B, Jakarta Selatan.",
                    'telepon' => "0812-1122-3344",
                    'status' => "VERIFIED",
                    'gambar' => "https://p-id.nownd.com/resource/apple-service-center.jpg", // Ganti URL gambar asli
                    'teknisi' => [
                        ['id' => 1, 'nama' => "Budi Santoso", 'email' => "budi@mail.com", 'spesialisasi' => "Smartphone"],
                        ['id' => 2, 'nama' => "Andi Wijaya", 'email' => "andi@mail.com", 'spesialisasi' => "Laptop & PC"],
                    ],
                    'jasa' => [
                        ['nama' => "Ganti LCD", 'harga' => "Rp 150.000"],
                        ['nama' => "Install OS", 'harga' => "Rp 200.000"],
                    ],
                    'komponen' => [
                        ['nama' => "LCD iPhone 11", 'stok' => 12],
                        ['nama' => "SSD 500GB", 'stok' => 5],
                    ]
                ]
            ]);
        });
    });
