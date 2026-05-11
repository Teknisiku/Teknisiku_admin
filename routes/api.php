<?php

// use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\KatalogJasaController;
use App\Http\Controllers\LayananServisController;
use App\Http\Controllers\DetailTransaksiController;
use App\Http\Controllers\KatalogProdukController;
use App\Http\Controllers\TeknisiController;
use App\Http\Controllers\TransaksiController;
use App\Http\Controllers\LaporanController;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'store']);
Route::post('/profile/upload', [AuthController::class, 'updateProfile']);


Route::get('/users', [AuthController::class, 'index']);
Route::post('/logout', [AuthController::class, 'logout']);

Route::prefix('perangkat')->group(function () {
    // Statis diletakkan di atas
    Route::get('/all', [DeviceController::class, 'allDevices']);
    Route::get('/my', [DeviceController::class, 'index']);

    Route::post('/', [DeviceController::class, 'store']); // Create
    Route::get('/{id}', [DeviceController::class, 'show']); // Detail

    // UPDATE: Wajib POST agar Multipart (Foto) terbaca oleh Laravel
    Route::post('/{id}', [DeviceController::class, 'update']);

    Route::delete('/{id}', [DeviceController::class, 'destroy']);
});

Route::prefix('katalog-jasa')->group(function () {

    Route::get('/', [KatalogJasaController::class, 'index']);

    Route::post('/', [KatalogJasaController::class, 'store']);

    Route::post('/update/{id}', [KatalogJasaController::class, 'update']);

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

    Route::post('/update/{id}', [KatalogProdukController::class, 'update']);

    Route::delete('/{id}', [KatalogProdukController::class, 'destroy']);

});



// Grouping route untuk manajemen user
Route::prefix('user')->group(function () {

    // Route untuk mengambil profil (semua atau spesifik via query param ?id=)
    Route::get('/profile', [UserController::class, 'getProfiles']);

    // Route untuk mengupdate data profil
    Route::post('/profile', [UserController::class, 'updateProfile']);
});

Route::prefix('teknisi')->group(function () {
    Route::post('/apply', [TeknisiController::class, 'apply']); // <--- Tambahkan ini

    // Route untuk mengambil semua teknisi
    Route::get('/teknisi', [TeknisiController::class, 'index']);

    // Route untuk mengambil detail teknisi berdasarkan ID
    Route::get('/teknisi/{id}', [TeknisiController::class, 'show']);

    Route::patch('/teknisi/{id}', [TeknisiController::class, 'update']);

    Route::delete('/teknisi/{id}', [TeknisiController::class, 'destroy']);
});

Route::get('/transaksi', [TransaksiController::class, 'index']);
Route::get('/transaksi/{id}', [TransaksiController::class, 'show']);
Route::post('/transaksi', [TransaksiController::class, 'store']);
Route::patch('/transaksi/{id}', [TransaksiController::class, 'update']);
Route::delete('/transaksi/{id}', [TransaksiController::class, 'destroy']);

Route::get('/laporan', [LaporanController::class, 'index']);
Route::get('/laporan/{id}', [LaporanController::class, 'show']);
Route::post('/laporan', [LaporanController::class, 'store']);
Route::delete('/laporan/{id}', [LaporanController::class, 'destroy']);
