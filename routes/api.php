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
use App\Http\Controllers\TokoController;
use App\Http\Controllers\PlatformKategoriController;
use App\Http\Controllers\TokoPlatformController;
use App\Http\Controllers\TeknisiController;
use App\Http\Controllers\TransaksiController;
use App\Http\Controllers\CabangController;
use App\Http\Controllers\JamOperasionalController;
use App\Http\Controllers\LaporanController;
use App\Http\Controllers\NotifikasiController;

Route::middleware('web')->group(function () {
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

    // CATATAN (FIX terkait Node gateway katalogJasa.js / katalogProduk.js):
    // Route GET '/' di bawah ini diteruskan ke service Node (gateway) yang
    // sekarang mendukung query param tambahan:
    //   GET /katalog-jasa?id_cabang={id_cabang}
    //   GET /katalog-produk?id_cabang={id_cabang}&status_produk=aktif
    // Tidak perlu ubah definisi route Laravel di bawah ini karena Laravel
    // (dan gateway Node) otomatis menerima query string tanpa perlu
    // dideklarasikan di route.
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

        Route::get('/filter/{id}', [DetailTransaksiController::class, 'getByTransaksi']);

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



    Route::prefix('toko')->group(function () {

        Route::get('/', [TokoController::class, 'index']);
        Route::post('/', [TokoController::class, 'store']);
        Route::post('/{id}', [TokoController::class, 'update']);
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
    // Grouping route untuk manajemen user
    Route::prefix('user')->group(function () {

        // Route untuk mengambil profil (semua atau spesifik via query param ?id=)
        Route::get('/profile', [UserController::class, 'getProfiles']);

        // Route untuk mengupdate data profil
        Route::post('/profile', [UserController::class, 'updateProfile']);
    });

    // CATATAN (FIX terkait Flutter teknisi_transaksi_service.dart):
    // Endpoint khusus "ambil teknisi berdasarkan id_user" BELUM ada di sini.
    // Saat ini Flutter terpaksa memanggil GET /teknisi/teknisi (index, semua
    // data) lalu mencari sendiri yang id_user-nya cocok — ini tidak efisien
    // untuk data besar. Disarankan tambahkan route baru, contoh:
    //   Route::get('/teknisi/by-user/{id_user}', [TeknisiController::class, 'showByUser']);
    // lalu update TeknisiController dengan method showByUser() yang query
    // where('id_user', $id_user)->first(). Setelah endpoint ini tersedia,
    // update getProfilTeknisiByUser() di teknisi_transaksi_service.dart agar
    // memanggil endpoint baru ini, bukan index().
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
    Route::get('/transaksi/untuk-teknisi', [TransaksiController::class, 'untukTeknisi']);
    Route::get('/transaksi/{id}', [TransaksiController::class, 'show']);
    Route::post('/transaksi', [TransaksiController::class, 'store']);
    Route::patch('/transaksi/{id}', [TransaksiController::class, 'update']);
    Route::delete('/transaksi/{id}', [TransaksiController::class, 'destroy']);

    Route::get('/cabang', [CabangController::class, 'index']);
    Route::post('/cabang', [CabangController::class, 'store']);
    Route::get('/cabang/{id}/detail', [CabangController::class, 'getDetailWithStats']);
    Route::post('/cabang/{id}', [CabangController::class, 'update']);
    Route::delete('/cabang/{id}', [CabangController::class, 'destroy']);

    Route::get('/jam-operasional', [JamOperasionalController::class, 'index']);
    Route::post('/jam-operasional', [JamOperasionalController::class, 'store']);
    Route::put('/jam-operasional/{id}', [JamOperasionalController::class, 'update']);
    Route::delete('/jam-operasional/{id}', [JamOperasionalController::class, 'destroy']);
    Route::get('/jam-operasional/cabang/{id_cabang}', [JamOperasionalController::class, 'getByCabang']);
    Route::post('/jam-operasional/cabang/{id_cabang}', [JamOperasionalController::class, 'bulkUpdate']);
    Route::get('/jam-operasional/status', [JamOperasionalController::class, 'status']);
    Route::get('/laporan', [LaporanController::class, 'index']);
    Route::get('/laporan/{id}', [LaporanController::class, 'show']);
    Route::post('/laporan', [LaporanController::class, 'store']);
    Route::delete('/laporan/{id}', [LaporanController::class, 'destroy']);


    Route::prefix('notifikasi')->group(function () {
        // 1. Create / Kirim Notif
        Route::post('/kirim', [NotifikasiController::class, 'kirimNotifikasi']);
        
        // 2. Read / Ambil List Notif per User
        Route::get('/user/{id_user}', [NotifikasiController::class, 'getNotifikasiByUser']);
        
        // 3. Update / Tandai Sudah Dibaca
        Route::put('/baca/{id}', [NotifikasiController::class, 'tandaiTerbaca']);
        
        // 4. Delete / Hapus Notif
        Route::delete('/hapus/{id}', [NotifikasiController::class, 'hapusNotifikasi']);
    });

});