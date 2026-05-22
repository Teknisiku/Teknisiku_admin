<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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
        Route::get('/pengguna/admin',   [UserController::class, 'indexAdmin'])  ->name('pengguna.admin');
        Route::get('/pengguna/user',    [UserController::class, 'indexUser'])   ->name('pengguna.user');
        Route::get('/pengguna/teknisi', [UserController::class, 'indexTeknisi'])->name('pengguna.teknisi');
        Route::get('/pengguna/owner',   [UserController::class, 'indexOwner'])  ->name('pengguna.owner');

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

        // ====== PENGATURAN & PROFIL ADMIN ======
        Route::get('/pengaturan', function () {
            return Inertia::render('pengaturan', [
                'user' => session('admin'),
            ]);
        })->name('pengaturan');

        Route::post('/update-profile',         [UserController::class, 'updateProfile'])       ->name('profile.update');
        Route::post('/delete-profile-picture', [UserController::class, 'deleteProfilePicture'])->name('profile.delete-picture');
        Route::post('/change-password',        [UserController::class, 'changePassword'])       ->name('profile.change-password');
    });