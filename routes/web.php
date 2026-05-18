<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return Inertia::render('Welcome');
});

// --- Route Autentikasi ---
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// --- Route Admin ---
Route::middleware(['admin.only'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        // Dashboard Admin
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // ====== DAFTAR PENGGUNA - 4 TAB ======
        Route::get('/pengguna/admin',   [UserController::class, 'indexAdmin'])  ->name('pengguna.admin');
        Route::get('/pengguna/user',    [UserController::class, 'indexUser'])   ->name('pengguna.user');
        Route::get('/pengguna/teknisi', [UserController::class, 'indexTeknisi'])->name('pengguna.teknisi');
        Route::get('/pengguna/owner',   [UserController::class, 'indexOwner'])  ->name('pengguna.owner');

        // ====== PERANGKAT MILIK USER TERTENTU (untuk modal Lihat Perangkat di tab Pengguna) ======
        Route::get('/pengguna/user/{userId}/perangkat', [DeviceController::class, 'devicesByUser'])
            ->name('pengguna.user.perangkat');


        // Halaman Pengajuan Toko
        Route::get('/pengajuan', function () {
            return Inertia::render('pengajuan', [
                'user' => session('admin'),
            ]);
        })->name('pengajuan');

        // Halaman Daftar Toko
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

        // Route Profile & Password
        Route::post('/update-profile',        [UserController::class, 'updateProfile']);
        Route::post('/delete-profile-picture',[UserController::class, 'deleteProfilePicture']);
        Route::post('/change-password',       [UserController::class, 'changePassword']);
    });