<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;


class CabangController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {

        $this->gatewayUrl =
            env('GATEWAY_URL', 'http://localhost:3000/api')
            . '/cabang'; 
    }

    /**
     * List Semua Cabang
     */
    public function index()
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get($this->gatewayUrl);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Tambah Cabang Baru
     */
    public function store(Request $request)
    {
        // Validasi input
        $request->validate([
            'id_toko' => 'required|string',
            'id_owner' => 'required|string',
            'nama_cabang' => 'required|string',
            'no_telp_cabang' => 'required|string',
            'alamat_lengkap' => 'required|string',
            'koordinat_gps' => 'nullable|string',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png|max:2048', // Maks 2MB
        ]);

        $token = session('access_token');

        $pendingRequest = Http::withToken($token)
            ->asMultipart();

        // Upload gambar jika ada
        if ($request->hasFile('gambar')) {
            $pendingRequest->attach(
                'gambar',
                file_get_contents($request->file('gambar')),
                $request->file('gambar')->getClientOriginalName()
            );
        }

        $payload = [
            'id_toko' => $request->id_toko,
            'id_owner' => $request->id_owner,
            'nama_cabang' => $request->nama_cabang,
            'no_telp_cabang' => $request->no_telp_cabang,
            'alamat_lengkap' => $request->alamat_lengkap,
        ];

        if ($request->filled('koordinat_gps')) {
            $payload['koordinat_gps'] = $request->koordinat_gps;
        }

        $response = $pendingRequest->post($this->gatewayUrl, $payload);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Update Data Cabang
     */
    public function update(Request $request, $id)
    {
        // Validasi input
        $request->validate([
            'nama_cabang' => 'sometimes|string',
            'no_telp_cabang' => 'sometimes|string',
            'alamat_lengkap' => 'sometimes|string',
            'koordinat_gps' => 'nullable|string',
            'status_approval' => 'sometimes|string',
            'status_toko' => 'sometimes|string',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png|max:2048', // Maks 2MB
        ]);

        $token = session('access_token');

        $pendingRequest = Http::withToken($token)
            ->asMultipart();

        // Upload gambar baru jika ada
        if ($request->hasFile('gambar')) {
            $pendingRequest->attach(
                'gambar',
                file_get_contents($request->file('gambar')),
                $request->file('gambar')->getClientOriginalName()
            );
        }

        $payload = [];
        $allowedFields = [
            'nama_cabang', 
            'no_telp_cabang', 
            'alamat_lengkap', 
            'koordinat_gps', 
            'status_approval', 
            'status_toko'
        ];

        foreach ($allowedFields as $field) {
            if ($request->has($field)) {
                $payload[$field] = $request->input($field);
            }
        }

        // Karena di Node.js kamu pakai router.put("/:id"), kita gunakan method spoofing ?_method=PUT
        $response = $pendingRequest->post(
            "{$this->gatewayUrl}/{$id}?_method=PUT",
            $payload
        );

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Hapus Cabang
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