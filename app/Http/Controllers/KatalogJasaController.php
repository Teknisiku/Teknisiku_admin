<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Katalog Jasa Management
 * API untuk mengelola data katalog jasa TeknisiKu.
 */
class KatalogJasaController extends Controller
{
    // URL Gateway Express
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api/katalog-jasa');
    }

    /**
     * List Semua Katalog Jasa
     * @authenticated
     */
    public function index()
    {
        $token = session('access_token');

        try {
            $response = Http::withToken($token)->get($this->gatewayUrl);

            if ($response->failed()) {
                return response()->json([
                    'message' => 'Gagal mengambil data dari Gateway',
                    'details' => $response->json()
                ], $response->status());
            }

            return response()->json(
                $response->json(),
                $response->status()
            );
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gateway tidak merespon. Pastikan Express berjalan di port 3000.'
            ], 503);
        }
    }

    /**
     * Tambah Katalog Jasa
     * @authenticated
     */
    public function store(Request $request)
    {
        // Validasi untuk memunculkan input field di Scribe
        $validated = $request->validate([
            'id_cabang' => 'required|string',
            'nama_layanan' => 'required|string',
            'estimasi_harga' => 'required|numeric',
            'deskripsi' => 'nullable|string',
            'status_jasa' => 'required|string',
            'gambar' => 'nullable|string',
            'garansi' => 'required|string',
        ]);

        $token = session('access_token');

        $response = Http::withToken($token)
            ->post($this->gatewayUrl, $validated);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Update Katalog Jasa
     *
     * @authenticated
     * @urlParam id string required ID Katalog Jasa (UUID).
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'nama_layanan' => 'sometimes|string',
            'estimasi_harga' => 'sometimes|numeric',
            'deskripsi' => 'sometimes|string',
            'status_jasa' => 'sometimes|string',
            'gambar' => 'sometimes|string',
            'garansi' => 'sometimes|string',
        ]);

        $token = session('access_token');

        $response = Http::withToken($token)
            ->patch("{$this->gatewayUrl}/{$id}", $validated);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Hapus Katalog Jasa
     *
     * @authenticated
     * @urlParam id string required ID Katalog Jasa (UUID).
     */
    public function destroy($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->delete("{$this->gatewayUrl}/{$id}");

        return response()->json(
            $response->json(),
            $response->status()
        );
    }
}