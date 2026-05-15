<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return view('welcome');
});


// Route::get('/dashboard', function () {
//     return view('dashboard');
// })->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/admin/users', [AuthController::class, 'index'])->name('admin.users');

// Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
// Route::post('/login', [AuthController::class, 'login']);
// Route::post('/logout', [AuthController::class, 'logout'])->name('logout');


Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Dashboard hanya bisa dibuka jika session 'is_logged_in' ada
Route::middleware(['web'])->group(function () {
    Route::get('/dashboard', function () {
        if (!session('is_logged_in')) return redirect('/login');
        return Inertia::render('dashboard'); // File dashboard.jsx kamu
    });
});

Route::middleware(['web', 'admin.only'])
    ->prefix('admin')
    ->group(function () {

    // Halaman Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/daftarpengguna', function () {
        return Inertia::render('daftarpengguna', [
            'user' => session('admin'), // Mengirim data RikoGembel untuk Sidebar
        ]);
    })->name('daftarpengguna');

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

Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
