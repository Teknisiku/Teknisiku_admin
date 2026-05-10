<?php

// use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
// use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;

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
