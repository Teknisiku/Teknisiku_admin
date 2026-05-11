<?php

// use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
// use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\TokoController;
use App\Http\Controllers\PlatformKategoriController;
use App\Http\Controllers\TokoPlatformController;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'store']);
Route::post('/profile/upload', [AuthController::class, 'updateProfile']);


Route::get('/users', [AuthController::class, 'index']);
Route::post('/logout', [AuthController::class, 'logout']);

Route::prefix('perangkat')->group(function () {
    // Khusus Admin: Melihat semua perangkat (URUTAN PENTING: Harus di atas {id})
    Route::get('/all', [DeviceController::class, 'allDevices']);

    // Menampilkan perangkat milik user yang login
    Route::get('/', [DeviceController::class, 'index']);

    // Tambah perangkat baru
    Route::post('/', [DeviceController::class, 'store']);

    // Menampilkan detail satu perangkat
    Route::get('/{id}', [DeviceController::class, 'show']);

    // Update perangkat (Ganti PUT jadi PATCH agar sinkron dengan Express)
    Route::patch('/{id}', [DeviceController::class, 'update']);

    // Hapus perangkat
    Route::delete('/{id}', [DeviceController::class, 'destroy']);
});

Route::prefix('toko')->group(function () {

    Route::get('/', [TokoController::class, 'index']);
    Route::post('/', [TokoController::class, 'store']);
    Route::patch('/{id}', [TokoController::class, 'update']);
    Route::delete('/{id}', [TokoController::class, 'destroy']);

});

Route::prefix('platform-kategori')->group(function () {
    Route::get('/', [PlatformKategoriController::class, 'index']);      // List semua 
    Route::get('/{id}', [PlatformKategoriController::class, 'show']);   // Detail satu kategori
    Route::post('/', [PlatformKategoriController::class, 'store']);     // Tambah kategori baru
    Route::patch('/{id}', [PlatformKategoriController::class, 'update']); // Update nama kategori
    Route::delete('/{id}', [PlatformKategoriController::class, 'destroy']); // Hapus kategori
});

Route::prefix('toko-platform')->group(function () {
    Route::get('/', [TokoPlatformController::class, 'index']); //
    Route::post('/', [TokoPlatformController::class, 'store']); //
    Route::patch('/{id}', [TokoPlatformController::class, 'update']); //
    Route::delete('/{id}', [TokoPlatformController::class, 'destroy']); //
});