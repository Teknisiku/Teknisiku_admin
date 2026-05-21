<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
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
        // Pastikan URL Gateway mengarah ke microservice Express Anda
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
        $token = session('access_token');
        
        try {
            $response = Http::withToken($token)->get("{$this->gatewayUrl}/all");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gateway tidak merespon. Gagal mengambil semua data perangkat.'
            ], 503);
        }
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

        // PENGAMAN 1: Jika token kosong di session, coba ambil dari Bearer Token Request
        if (!$token) {
            $token = request()->bearerToken();
        }

        try {
            // Menembak Express Gateway (Contoh: http://localhost:3000/api/perangkat/user/UUID-USER)
            $response = Http::withToken($token)
                            ->timeout(10) // Mencegah loading terlalu lama jika gateway mati
                            ->get("{$this->gatewayUrl}/user/{$userId}");

            // PENGAMAN 2: Jika gateway merespon tapi mengembalikan status gagal (4xx atau 5xx)
            if ($response->failed()) {
                Log::error('DeviceController: Gateway mengembalikan status eror', [
                    'userId' => $userId,
                    'status' => $response->status(),
                    'body'   => $response->body(),
                ]);

                return Inertia::render('penggunaPerangkat', [
                    'user'    => session('admin'),
                    'devices' => [],
                    'userId'  => $userId,
                    'error'   => 'Gagal memuat data perangkat dari server gateway (Status: ' . $response->status() . ').',
                ]);
            }

            $raw = $response->json();
            
            // PENGAMAN 3: Ekstraksi data secara berlapis agar adaptif dengan format json Express
            if (isset($raw['data'])) {
                $devices = $raw['data'];
            } elseif (isset($raw['perangkat'])) {
                $devices = $raw['perangkat'];
            } else {
                $devices = $raw;
            }

            // Validasi filter tambahan: Jika Express mengirim respon sukses namun berformat object error atau bukan list array
            if (!is_array($devices) || (isset($devices['status']) && $devices['status'] === 'error')) {
                $devices = [];
            }

            // Kembalikan ke halaman React penggunaPerangkat (huruf p kecil di awal sesuai file Anda)
            return Inertia::render('penggunaPerangkat', [
                'user'    => session('admin'),
                'devices' => $devices,
                'userId'  => $userId,
                'error'   => null,
            ]);

        } catch (\Exception $e) {
            // PENGAMAN 4: Mengatasi jika server Express mati total / tidak aktif
            Log::error('DeviceController: Koneksi Gateway terputus (Express Mati)', [
                'userId'  => $userId,
                'message' => $e->getMessage()
            ]);

            return Inertia::render('penggunaPerangkat', [
                'user'    => session('admin'),
                'devices' => [],
                'userId'  => $userId,
                'error'   => 'Tidak dapat terhubung ke server gateway. Pastikan microservice Express berjalan di port 3000.',
            ]);
        }
    }

    /**
     * Tambah Perangkat Baru
     * @authenticated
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

        try {
            $response = Http::withToken($token)
                ->attach(
                    'foto_perangkat',
                    file_get_contents($request->file('foto_perangkat')),
                    $request->file('foto_perangkat')->getClientOriginalName()
                )
                ->post($this->gatewayUrl, $request->except('foto_perangkat'));

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gagal terhubung ke Gateway untuk menambah perangkat.'
            ], 503);
        }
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
            'foto_perangkat'=> 'nullable|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        
        try {
            $api = Http::asMultipart()->withToken($token);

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
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gagal terhubung ke Gateway untuk memperbarui perangkat.'
            ], 503);
        }
    }

    /**
     * Hapus Perangkat
     * @authenticated
     */
    public function destroy($id)
    {
        $token = session('access_token');
        
        try {
            $response = Http::withToken($token)->delete("{$this->gatewayUrl}/{$id}");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gagal terhubung ke Gateway untuk menghapus perangkat.'
            ], 503);
        }
    }
}