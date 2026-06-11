<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group KatalogProduk
 * API untuk mengelola katalog produk.
 */
class KatalogProdukController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api') . '/katalog-produk';
    }

    /**
     * List Semua Katalog Produk
     */
    public function index()
    {
        $token = session('access_token');

        $response = Http::withToken($token)->get($this->gatewayUrl);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Tambah Katalog Produk (Maksimal 5 Gambar)
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_cabang' => 'required|string',
            'nama_produk' => 'required|string',
            'deskripsi' => 'required|string',
            'estimasi_harga' => 'required|numeric|min:0',
            'stok' => 'required|numeric|min:0',
            'status_produk' => 'required|string',
            'gambar' => 'required|array|max:5', // Validasi array maksimal 5
            'gambar.*' => 'image|mimes:jpg,jpeg,png|max:2048',
            'garansi' => 'required|string',
        ]);

        $token = session('access_token');

        $pendingRequest = Http::withToken($token)
            ->asMultipart()
            ->attach('id_cabang', $request->id_cabang)
            ->attach('nama_produk', $request->nama_produk)
            ->attach('deskripsi', $request->deskripsi)
            ->attach('estimasi_harga', $request->estimasi_harga)
            ->attach('stok', $request->stok)
            ->attach('status_produk', $request->status_produk)
            ->attach('garansi', $request->garansi);

        // Upload banyak gambar ke backend Node.js
        if ($request->hasFile('gambar')) {
            foreach ($request->file('gambar') as $file) {
                $pendingRequest->attach(
                    'gambar', // Diambil oleh Multer array di node.js
                    file_get_contents($file->getRealPath()),
                    $file->getClientOriginalName()
                );
            }
        }

        $response = $pendingRequest->post($this->gatewayUrl);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Update Katalog Produk (Tambah Gambar Baru - Maksimal 5)
     */
    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_produk' => 'required|string',
            'deskripsi' => 'required|string',
            'estimasi_harga' => 'required|numeric|min:0',
            'stok' => 'required|numeric',
            'status_produk' => 'required|string',
            'gambar' => 'nullable|array|max:5', // Diubah jadi nullable karena edit bersifat opsional
            'gambar.*' => 'image|mimes:jpg,jpeg,png|max:2048',
            'garansi' => 'required|string',
        ]);

        $token = session('access_token');

        // Solusi Utama: Gunakan Spoofing Method Multipart PATCH di PHP
        // Kita kirim via request POST, tapi disisipkan field '_method' => 'PATCH'
        $pendingRequest = Http::withToken($token)
            ->asMultipart()
            ->attach('_method', 'PATCH') // Menipu HTTP Client agar bertindak sebagai PATCH
            ->attach('nama_produk', $request->nama_produk)
            ->attach('deskripsi', $request->deskripsi)
            ->attach('estimasi_harga', $request->estimasi_harga)
            ->attach('stok', $request->stok)
            ->attach('status_produk', $request->status_produk)
            ->attach('garansi', $request->garansi);

        // Upload tambahan gambar baru jika ada
        if ($request->hasFile('gambar')) {
            foreach ($request->file('gambar') as $file) {
                $pendingRequest->attach(
                    'gambar', 
                    file_get_contents($file->getRealPath()),
                    $file->getClientOriginalName()
                );
            }
        }

        // Diubah menjadi ->post() karena method asli PATCH sudah ditaruh di dalam attach('_method')
        $response = $pendingRequest->post("{$this->gatewayUrl}/{$id}");

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Hapus Katalog Produk
     */
    public function destroy($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)->delete("{$this->gatewayUrl}/{$id}");

        return response()->json(
            $response->json(),
            $response->status()
        );
    }
}