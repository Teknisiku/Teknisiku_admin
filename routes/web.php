<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PengajuanController;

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

        Route::get('/pengajuan/ajuan', function () {
            return Inertia::render('pengajuanTabsAjuan', [
                'user' => session('admin'),
            ]);
        })->name('/pengajuan/ajuan');

        Route::get('/pengajuan/disetujui', function () {
            return Inertia::render('pengajuanTabsDisetujui', [
                'user' => session('admin'),
            ]);
        })->name('/pengajuan/disetujui');

        Route::get('/pengajuan/ditolak', function () {
            return Inertia::render('pengajuanTabsDitolak', [
                'user' => session('admin'),
            ]);
        })->name('/pengajuan/ditolak');

        Route::get('/pengajuan/ajuan', [PengajuanController::class, 'ajuan'])
            ->name('pengajuan.ajuan');

        // Halaman Daftar Toko (DaftarToko)
        Route::get('/daftartoko', function () {
            return Inertia::render('daftartoko', [
                'user' => session('admin'),
            ]);
        })->name('daftartoko');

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
