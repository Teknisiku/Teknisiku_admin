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

Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::get('/dashboard', function () {
    return Inertia::render('dashboard', [
        'auth' => [
            'user' => ['name' => 'Riko'] // Nanti ambil dari auth() sebenarnya
        ],
        'stats' => [
            'total_service' => 120,
            'completed' => 95,
            'pending' => 25
        ]
    ]);
});
