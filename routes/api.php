<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'store']);

Route::prefix('admin')->group(function () {
    Route::get('/profiles', [UserController::class, 'getAllProfiles']);
    Route::get('/profiles/{id}', [UserController::class, 'getProfileById']);
    Route::get('/devices', [UserController::class, 'getMyDevices']);
});

// Grouping biar rapi di Scramble
Route::prefix('devices')->group(function () {
    Route::get('/', [DeviceController::class, 'index']);      // Lihat semua
    Route::post('/', [DeviceController::class, 'store']);     // Tambah
    Route::put('/{id}', [DeviceController::class, 'update']); // Update
    Route::delete('/{id}', [DeviceController::class, 'destroy']); // Hapus
});
