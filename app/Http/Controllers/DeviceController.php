<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

/**
 * @group Device Management
 * API untuk mengelola perangkat laptop/hardware milik user TeknisiKu.
 */
class DeviceController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = rtrim(env('GATEWAY_URL', 'http://localhost:3000/api/perangkat'), '/');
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
        $token    = session('access_token');
        $response = Http::withToken($token)->get("{$this->gatewayUrl}/all");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Halaman Perangkat Milik User Tertentu (Admin View)
     * Dipanggil saat admin klik "Lihat Perangkat" di tab Pengguna
     * @authenticated
     * @urlParam userId string required ID User pemilik perangkat.
     */
    public function devicesByUser($userId)
    {
        $token = session('access_token');

        try {
            $response = Http::withToken($token)
                ->get("{$this->gatewayUrl}/user/{$userId}");

            if ($response->failed()) {
                \Log::error('DeviceController: Gagal ambil perangkat user', [
                    'userId' => $userId,
                    'status' => $response->status(),
                    'body'   => $response->body(),
                ]);

                // Tetap render halaman dengan data kosong + pesan error
                return Inertia::render('penggunaPerangkat', [
                    'user'    => session('admin'),
                    'devices' => [],
                    'userId'  => $userId,
                    'error'   => 'Gagal memuat perangkat. Coba lagi nanti.',
                ]);
            }

            $raw     = $response->json();
            $devices = $raw['data'] ?? $raw ?? [];

            // Pastikan selalu array
            if (!is_array($devices)) {
                $devices = [];
            }

            return Inertia::render('penggunaPerangkat', [
                'user'    => session('admin'),
                'devices' => $devices,
                'userId'  => $userId,
                'error'   => null,
            ]);

        } catch (\Exception $e) {
            \Log::error('DeviceController: Exception', ['message' => $e->getMessage()]);

            return Inertia::render('penggunaPerangkat', [
                'user'    => session('admin'),
                'devices' => [],
                'userId'  => $userId,
                'error'   => 'Gateway tidak merespon.',
            ]);
        }
    }

    /**
     * Tambah Perangkat Baru
     * @authenticated
     * @bodyParam foto_perangkat file required Gambar perangkat laptop.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama'          => 'required|string',
            'deskripsi'     => 'required|string',
            'merk'          => 'required|string',
            'model'         => 'required|string',
            'serial_number' => 'required|string',
            'foto_perangkat'=> 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $token = session('access_token') ?? $request->bearerToken();

        $response = Http::withToken($token)
            ->attach(
                'foto_perangkat',
                file_get_contents($request->file('foto_perangkat')),
                $request->file('foto_perangkat')->getClientOriginalName()
            )
            ->post($this->gatewayUrl, $request->except('foto_perangkat'));

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Perangkat
     * @authenticated
     */
    public function update(Request $request, $id)
    {
        $request->validate([
            'nama'          => 'required|string',
            'deskripsi'     => 'required|string',
            'merk'          => 'required|string',
            'model'         => 'required|string',
            'serial_number' => 'required|string',
            'foto_perangkat'=> 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        $api   = Http::asMultipart()->withToken($token);

        if ($request->hasFile('foto_perangkat')) {
            $api->attach(
                'foto_perangkat',
                file_get_contents($request->file('foto_perangkat')),
                $request->file('foto_perangkat')->getClientOriginalName()
            );
        }

        $response = $api->post("{$this->gatewayUrl}/{$id}", array_merge(
            $request->except(['foto_perangkat', '_method']),
            ['_method' => 'PATCH']
        ));

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Perangkat
     * @authenticated
     * @urlParam id string required ID Perangkat (UUID).
     */
    public function destroy($id)
    {
        $token    = session('access_token');
        $response = Http::withToken($token)->delete("{$this->gatewayUrl}/{$id}");

        return response()->json($response->json(), $response->status());
    }
}