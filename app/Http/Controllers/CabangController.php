<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class CabangController extends Controller
{
    /**
     * List Data Cabang
     */
    public function index(Request $request)
    {
        // Ambil token dari header Authorization (Scramble) atau Session
        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->get('http://localhost:3000/api/cabang');

        return response()->json($response->json(), $response->status());
    }

    /**
     * Tambah Cabang
     * @bodyParam id_owner string uuid Required ID Owner.
     * @bodyParam nama_cabang string Required Nama Cabang.
     * @bodyParam no_telp_cabang string Required No Telp Cabang.
     * @bodyParam alamat_lengkap string Required Alamat Lengkap.
     * @bodyParam koordinat_gps string Required Titik Koordinat GPS.
     */
    public function store(Request $request)
    {

        $validated = $request->validate([
            'id_toko'        => 'required|uuid',
            'id_owner'       => 'required|uuid',
            'nama_cabang'    => 'required|string',
            'no_telp_cabang' => 'required|string',
            'alamat_lengkap' => 'required|string',
            'koordinat_gps'  => 'required|string',
        ]);

        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Kirim data ke Express Gateway (Node.js)
        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/cabang', $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Cabang
     * @bodyParam nama_cabang string Nama Cabang.
     * @bodyParam no_telp_cabang string No Telp Cabang.
     * @bodyParam alamat_lengkap string Alamat Lengkap.
     * @bodyParam koordinat_gps string Titik Koordinat GPS.
     * @bodyParam status_approval string Status Approval.
     * @bodyParam status_toko string Status Toko.
     */
    public function update(Request $request, $id)
    {

        $validated = $request->validate([
            'nama_cabang'     => 'nullable|string',
            'no_telp_cabang'  => 'nullable|string',
            'alamat_lengkap'  => 'nullable|string',
            'koordinat_gps'   => 'nullable|string',
            'status_approval' => 'nullable|string',
            'status_toko'     => 'nullable|string',
        ]);

        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->put("http://localhost:3000/api/cabang/{$id}", $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Cabang
     */
    public function destroy(Request $request, $id)
    {
        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->delete("http://localhost:3000/api/cabang/{$id}");

        return response()->json($response->json(), $response->status());
    }
}