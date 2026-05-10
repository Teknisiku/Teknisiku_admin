<?php

// use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
// use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\KatalogJasaController;
use App\Http\Controllers\LayananServisController;
use App\Http\Controllers\DetailTransaksiController;
use App\Http\Controllers\KatalogProdukController;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'store']);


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

Route::prefix('katalog-jasa')->group(function () {

    Route::get('/', [KatalogJasaController::class, 'index']);

    Route::post('/', [KatalogJasaController::class, 'store']);

    Route::patch('/{id}', [KatalogJasaController::class, 'update']);

    Route::delete('/{id}', [KatalogJasaController::class, 'destroy']);
});

Route::prefix('layanan-servis')->group(function () {

    Route::get('/', [LayananServisController::class, 'index']);

    Route::post('/', [LayananServisController::class, 'store']);

    Route::patch('/{id}', [LayananServisController::class, 'update']);

    Route::delete('/{id}', [LayananServisController::class, 'destroy']);
});

Route::prefix('detail-transaksi')->group(function () {

    Route::get('/', [DetailTransaksiController::class, 'index']);

    Route::post('/', [DetailTransaksiController::class, 'store']);

    Route::patch('/{id}', [DetailTransaksiController::class, 'update']);

    Route::delete('/{id}', [DetailTransaksiController::class, 'destroy']);

});

Route::prefix('katalog-produk')->group(function () {

    Route::get('/', [KatalogProdukController::class, 'index']);

    Route::post('/', [KatalogProdukController::class, 'store']);

    Route::patch('/{id}', [KatalogProdukController::class, 'update']);

    Route::delete('/{id}', [KatalogProdukController::class, 'destroy']);

});



