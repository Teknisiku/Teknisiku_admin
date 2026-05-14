<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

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

        // 1. Dashboard Utama
        Route::get('/dashboard', function () {
            return Inertia::render('dashboard', ['user' => session('admin')]);
        })->name('dashboard');

        // 2. Modul Pengguna (Nested Groups)
        Route::prefix('pengguna')->group(function () {
            // Halaman Utama Tabs (Daftar Pengguna)
            Route::get('/', function () {
                return Inertia::render('daftarpengguna', ['user' => session('admin')]);
            })->name('pengguna.index');

            // Sub-modul Admin
            Route::prefix('admin')->group(function () {
                Route::get('/', function () {
                    return Inertia::render('penggunaTabsAdmin', ['user' => session('admin')]);
                })->name('pengguna.admin.index');
            });

            Route::prefix('user')->group(function () {
                Route::get('/', function () {
                    return Inertia::render('penggunaTabsUser', ['user' => session('admin')]);
                })->name('pengguna.user.index');
            });

            // Sub-modul Teknisi, Owner, dll bisa ditambah di sini
        });

        // 3. Modul Pengajuan
        Route::prefix('pengajuan')->group(function () {
            Route::get('/', function () {
                return Inertia::render('pengajuan', ['user' => session('admin')]);
            })->name('pengajuan.index');
        });

        // 4. Modul Toko
        Route::prefix('toko')->group(function () {
            Route::get('/', function () {
                return Inertia::render('daftartoko', ['user' => session('admin')]);
            })->name('toko.index');
        });

        // 5. Pengaturan
        Route::get('/pengaturan', function () {
            return Inertia::render('pengaturan', ['user' => session('admin')]);
        })->name('pengaturan');
    });
