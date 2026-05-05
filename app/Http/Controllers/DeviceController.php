<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Device Management
 * API untuk mengelola perangkat laptop/hardware milik user TeknisiKu.
 */
class DeviceController extends Controller
{
    // Mengambil URL Gateway dari .env agar dinamis
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api/perangkat');
    }

    /**
     * List Semua Perangkat Saya (User)
     * @authenticated
     */
    public function index()
    {
        $token = session('access_token');

        try {
            $response = Http::withToken($token)->get("{$this->gatewayUrl}/my");

            if ($response->failed()) {
                return response()->json([
                    'message' => 'Gagal mengambil data dari Gateway',
                    'details' => $response->json()
                ], $response->status());
            }

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gateway tidak merespon. Pastikan Express berjalan di port 3000.'
            ], 503);
        }
    }

    /**
     * List Semua Perangkat (Admin Only)
     * @authenticated
     */
    public function allDevices()
    {
        $token = session('access_token');
        $response = Http::withToken($token)->get("{$this->gatewayUrl}/all");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Tambah Perangkat Baru
     * @authenticated
     */
    public function store(Request $request)
    {
        // Validasi ini yang membuat Scribe menampilkan input field otomatis
        $validated = $request->validate([
            'nama' => 'required|string',
            'deskripsi' => 'nullable|string',
            'merk' => 'nullable|string',
            'model' => 'nullable|string',
            'serial_number' => 'nullable|string',
        ]);

        $token = session('access_token');
        $response = Http::withToken($token)->post($this->gatewayUrl, $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Data Perangkat
     *
     * @authenticated
     * @urlParam id string required ID Perangkat (UUID). Example: 3755895b-3e4d-410b-b3ec-8dca61af07c0
     */
    public function update(Request $request, $id)
    {
        // VALIDASI INI WAJIB ADA agar Scribe memunculkan form input di dokumentasi
        $validated = $request->validate([
            'nama' => 'sometimes|string',
            'deskripsi' => 'sometimes|string',
            'merk' => 'sometimes|string',
            'model' => 'sometimes|string',
            'status' => 'sometimes|string',
        ]);

        // Tetap gunakan trim untuk status agar tidak melanggar constraint DB
        if (isset($validated['status'])) {
            $validated['status'] = trim($validated['status']);
        }

        $token = session('access_token');
        $response = Http::withToken($token)->patch("{$this->gatewayUrl}/{$id}", $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Perangkat
     * @authenticated
     * @urlParam id string required ID Perangkat (UUID).
     */
    public function destroy($id)
    {
        $token = session('access_token');
        $response = Http::withToken($token)->delete("{$this->gatewayUrl}/{$id}");

        return response()->json($response->json(), $response->status());
    }
}
