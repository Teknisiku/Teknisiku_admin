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

Route::get('/dashboard', function () {
    // Memanggil file dashboard.jsx di folder js/Pages
    return Inertia::render('dashboard', [
        'user' => session('admin'), // Mengirim data user dari session ke React
    ]);
})->middleware(['web']);
