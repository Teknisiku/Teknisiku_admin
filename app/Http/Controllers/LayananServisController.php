<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Layanan Servis Management
 * API untuk mengelola data layanan servis TeknisiKu.
 */
class LayananServisController extends Controller
{
    // URL Gateway Express
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api/layanan-servis');
    }

    /**
     * List Semua Layanan Servis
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
     * Tambah Layanan Servis
     * @authenticated
     */
    public function store(Request $request)
    {
        // Validasi untuk Scribe
        $validated = $request->validate([
            'id_transaksi' => 'required|string',
            'id_katalog_jasa' => 'required|string',
            'harga_jasa' => 'required|numeric',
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
     * Update Layanan Servis
     *
     * @authenticated
     * @urlParam id string required ID Layanan Servis (UUID).
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'harga_jasa' => 'sometimes|numeric',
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
     * Hapus Layanan Servis
     *
     * @authenticated
     * @urlParam id string required ID Layanan Servis (UUID).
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