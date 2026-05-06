<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class UserController extends Controller
{
    // Pastikan URL mengarah ke Express Gateway kamu
    private $gatewayUrl = 'http://localhost:3000/api/user/profile';

    /**
     * Mengambil semua data profil dari Express Gateway
     */
    public function getProfiles(Request $request)
    {
        // 1. Ambil token dari session (Hasil login sebelumnya)
        $token = session('access_token');

        if (!$token) {
            return response()->json([
                'status' => 'error',
                'message' => 'Silakan login terlebih dahulu (Token tidak ditemukan)'
            ], 401);
        }

        // 2. Tembak Express Gateway menggunakan GET
        // Kita tidak perlu kirim query param ID lagi karena Express sudah di-set untuk ambil SEMUA
        $response = Http::withToken($token)
            ->timeout(10) // Tambahkan timeout biar nggak nunggu kelamaan kalau Express mati
            ->get($this->gatewayUrl);

        // 3. Kembalikan response apa adanya dari Express ke Frontend/Dokumentasi API
        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Profile
     * Mengubah nama dan foto profil user yang sedang login.
     *
     * @bodyParam nama string Example: Riko
     * @bodyParam gambar_profile string Example: https://link-foto.com/foto.jpg
     */
    public function updateProfile(Request $request)
    {
        // Validasi agar input muncul di dokumentasi
        $request->validate([
            'nama' => 'sometimes|string|max:255',
            'gambar_profile' => 'sometimes|string',
        ]);

        $token = session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Hanya kirim data yang diizinkan
        $payload = $request->only(['nama', 'gambar_profile']);

        $response = Http::withToken($token)->patch($this->gatewayUrl, $payload);
        return response()->json($response->json(), $response->status());
    }
}
