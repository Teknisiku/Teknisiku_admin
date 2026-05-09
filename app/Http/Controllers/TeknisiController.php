<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TeknisiController extends Controller
{
    /**
     * Daftar Jadi Teknisi
     *
     * @bodyParam id_cabang string uuid Required ID Cabang. Example: c0000000-0000-0000-0000-000000000001
     * @bodyParam deskripsi string Required Deskripsi keahlian. Example: Ahli MacBook M-Series.
     * @bodyParam ijazah string Required URL file ijazah.
     * @bodyParam ktp string Required URL file KTP.
     */
    public function apply(Request $request)
    {
        $request->validate([
            'id_cabang' => 'required|uuid',
            'deskripsi' => 'required|string',
            'ijazah'    => 'required|string',
            'ktp'       => 'required|string',
            'sertifikat' => 'nullable|string',
        ]);

        $token = session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Tembak ke Express Gateway
        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/teknisi/apply', $request->all());

        return response()->json($response->json(), $response->status());
    }

    /**
     * Ambil data teknisi
     *
     */
    public function index($id = null)
    {
        $token = session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Jika ada ID, tambahkan ke URL
        $url = 'http://localhost:3000/api/teknisi' . ($id ? '/' . $id : '');

        $response = Http::withToken($token)->get($url);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Data Teknisi
     *
     * * Update informasi teknisi. Field 'id_user' dan 'id_teknisi' tidak dapat diubah.
     * * @urlParam id string uuid Required ID Teknisi. Example: c0000000-0000-0000-0000-000000000001
     * @bodyParam id_cabang string uuid ID Cabang baru jika pindah cabang.
     * @bodyParam deskripsi string Deskripsi keahlian terbaru.
     */
    public function update(Request $request, $id)
    {
        // Validasi input (Semua opsional karena ini PATCH)
        $validated = $request->validate([
            'id_cabang' => 'nullable|uuid',
            'deskripsi' => 'nullable|string',
            'ijazah'    => 'nullable|string',
            'sertifikat' => 'nullable|string',
            'ktp'       => 'nullable|string',
        ]);

        $token = session('access_token');

        // Tembak ke Express
        $response = Http::withToken($token)
            ->patch("http://localhost:3000/api/teknisi/{$id}", $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Teknisi
     * 
     * * Menghapus data teknisi dan mengembalikan role pengguna tersebut menjadi 'user'.
     * * @urlParam id string uuid Required ID Teknisi. Example: c0000000-0000-0000-0000-000000000001
     */
    public function destroy($id)
    {
        $token = session('access_token');

        // Tembak ke Express dengan method DELETE
        $response = Http::withToken($token)
            ->delete("http://localhost:3000/api/teknisi/{$id}");

        return response()->json($response->json(), $response->status());
    }
}
