<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TokoAdminController;
use App\Http\Controllers\CabangTokoAdminController;


Route::get('/', function () {
    return Inertia::render('Welcome');
});

// --- Route Autentikasi ---
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// --- Route Admin ---
// Digabungkan dalam satu group dengan prefix 'admin' agar rapi dan sesuai dengan Sidebar.jsx
Route::middleware(['admin.only'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        // Dashboard Admin
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Daftar Pengguna
        Route::get('/pengguna/admin', function () {
            return Inertia::render('penggunaTabsAdmin', [
                'user' => session('admin'),
            ]);
        })->name('/pengguna/admin');

        Route::get('/pengguna/user', function () {
            return Inertia::render('penggunaTabsUser', [
                'user' => session('admin'),
            ]);
        })->name('/pengguna/user');

        // Halaman Pengajuan Toko
        Route::get('/pengajuan', function () {
            return Inertia::render('pengajuan', [
                'user' => session('admin'),
            ]);
        })->name('pengajuan');

        // Halaman Daftar Toko (DaftarToko)
        Route::get('/daftartoko', function () {
            return Inertia::render('daftartoko', [
                'user' => session('admin'),
            ]);
        })->name('daftartoko');

        Route::get('/daftartoko', [TokoAdminController::class, 'index'])->name('daftartoko');

        Route::get('/cabang-toko', [CabangTokoAdminController::class, 'index']);

        //Halaman Cabang Toko 
        Route::get('/cabangtoko', function (\Illuminate\Http\Request $request) {
            return Inertia::render('cabangtoko', [
                'user' => session('admin'),
                // Menangkap data brand_id dari URL (?brand_id=...) lalu dikirim ke React props
                'brand_id' => $request->query('brand_id') 
            ]);
        })->name('cabangtoko');
        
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
        
    });


    