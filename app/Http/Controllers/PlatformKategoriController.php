<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Master Data
 * API untuk mengelola kategori platform laptop (Asus, Dell, Apple, dll) melalui Gateway.
 */
class PlatformKategoriController extends Controller
{
    // URL Gateway untuk platform-kategori
    protected $gatewayUrl;

    public function __construct()
    {
        // Mengambil base URL dari .env, pastikan GATEWAY_URL sudah diatur ke port 3000
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api') . '/platform-kategori';
    }

    /**
     * List Semua Kategori
     * Mengambil daftar semua brand laptop yang tersedia.
     */
    public function index()
    {
        try {
            $response = Http::get($this->gatewayUrl);

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gateway Node.js tidak merespon.',
                'error' => $e->getMessage()
            ], 503);
        }
    }

    /**
     * Detail Kategori
     * @urlParam id string required ID Platform (UUID).
     */
    public function show($id)
    {
        $response = Http::get("{$this->gatewayUrl}/{$id}");
        return response()->json($response->json(), $response->status());
    }

    /**
     * Tambah Kategori Baru
     * @bodyParam nama_platform string required Nama brand laptop. Example: Lenovo
     */
    public function store(Request $request)
    {
        // Validasi agar Scribe/Scramble memunculkan input field
        $validated = $request->validate([
            'nama_platform' => 'required|string',
        ]);

        $response = Http::post($this->gatewayUrl, $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Nama Kategori
     * @urlParam id string required ID Platform (UUID).
     * @bodyParam nama_platform string required Nama brand laptop baru.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'nama_platform' => 'required|string',
        ]);

        $response = Http::patch("{$this->gatewayUrl}/{$id}", $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Kategori
     * @urlParam id string required ID Platform (UUID).
     */
    public function destroy($id)
    {
        $response = Http::delete("{$this->gatewayUrl}/{$id}");

        return response()->json($response->json(), $response->status());
    }
}