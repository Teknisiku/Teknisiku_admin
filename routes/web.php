<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PengajuanController;
use App\Http\Controllers\TokoAdminController;
use App\Http\Controllers\CabangTokoAdminController;
use App\Http\Controllers\CabangTokoDetailController;


// --- Halaman Utama ---
Route::get('/', function () {
    return Inertia::render('Welcome');
});

// --- Rute Autentikasi ---
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
// Rute POST Login & Logout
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

        // Halaman Pengajuan Toko
        Route::get('/pengajuan', [PengajuanController::class, 'ajuan'])->name('pengajuan');
        Route::get('/pengajuan/disetujui', [PengajuanController::class, 'disetujui']);
        Route::get('/pengajuan/ditolak', [PengajuanController::class, 'ditolak']);
        Route::get('/pengajuan/{id}/detail', [PengajuanController::class, 'detail'])->name('pengajuan.detail');
        Route::post('/pengajuan/{id}/approve', [PengajuanController::class, 'approve'])->name('pengajuan.approve');
        Route::post('/pengajuan/{id}/pending', [PengajuanController::class, 'pendingStatus'])->name('pengajuan.pending');
        Route::post('/pengajuan/{id}/ban', [PengajuanController::class, 'ban'])->name('pengajuan.ban');

        Route::get('/daftartoko', [TokoAdminController::class, 'index'])->name('daftartoko');
        Route::get('/cabangtoko', [CabangTokoAdminController::class, 'index'])->name('cabangtoko');
        Route::get('/cabangtoko/{id}/detail', [CabangTokoDetailController::class, 'index'])->name('cabangtoko.detail');

        // Halaman Pengaturan
        Route::get('/pengaturan', function () {
            return Inertia::render('pengaturan', [
                'user' => session('admin'),
            ]);
        })->name('pengaturan');

        // Route untuk menangani update data dari halaman pengaturan
        Route::post('/update-profile', [UserController::class, 'updateProfile']);
        // Rute Post Profil
        Route::post('/delete-profile-picture', [UserController::class, 'deleteProfilePicture']);
        Route::post('/change-password', [UserController::class, 'changePassword']);
    });
