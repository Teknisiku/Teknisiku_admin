<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class LaporanController extends Controller
{
    public function index()
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get('http://localhost:3000/api/laporan');

        return response()->json($response->json(), $response->status());
    }

    public function show($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get("http://localhost:3000/api/laporan/{$id}");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Buat Laporan Baru
     * @requestBody multipart/form-data
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_transaksi' => 'required|uuid',
            'alasan'       => 'required|string',
            'gambar'       => 'required|image|mimes:jpeg,png,jpg|max:2048', // Validasi file gambar
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $api = Http::withToken($token);

        // Lampirkan file gambar ke request
        $api->attach(
            'gambar',
            file_get_contents($request->file('gambar')),
            $request->file('gambar')->getClientOriginalName()
        );

        // Kirim data laporan ke Express
        $response = $api->post('http://localhost:3000/api/laporan', [
            'id_transaksi' => $request->id_transaksi,
            'alasan'       => $request->alasan,
        ]);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Laporan
     * @urlParam id string uuid Required ID Laporan.
     */
    public function destroy(Request $request, $id) // <--- Tambahkan Request $request di sini
    {
        // Sekarang $request sudah didefinisikan, jadi tidak error lagi
        $token = session('access_token') ?? $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Kirim request DELETE ke Express
        $response = Http::withToken($token)
            ->delete("http://localhost:3000/api/laporan/{$id}");

        return response()->json($response->json(), $response->status());
    }
}
