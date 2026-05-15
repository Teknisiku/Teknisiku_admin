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

        // 3. Update Session dengan data terbaru dari API Gateway
        if ($response->successful()) {
            $userData = $response->json();
            // Simpan ke session agar sidebar sinkron saat refresh
            session(['user' => $userData]);
        }

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Profile
     * Mengubah nama dan foto profil user yang sedang login.
     *  @bodyParam nama string required Example: Riko
     * @bodyParam gambar_profile file required
     */
    public function updateProfile(Request $request)
    {
        // 1. Validasi wajib agar tombol upload muncul di Scramble
        $request->validate([
            'nama' => 'required|string|max:255',
            'gambar_profile' => 'required|file|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // 2. Kirim ke Express menggunakan attach
        // Gunakan post() untuk stabilitas multipart, tapi timpa methodnya jadi PATCH
        $response = Http::withToken($token)
            ->attach(
                'gambar_profile',
                file_get_contents($request->file('gambar_profile')),
                $request->file('gambar_profile')->getClientOriginalName()
            )
            ->post('http://localhost:3000/api/user/profile', [
                '_method' => 'PATCH', // Method spoofing untuk Express
                'nama' => $request->nama,
            ]);

        // Update Session jika update berhasil
        if ($response->successful()) {
            $result = $response->json();
            if (isset($result['data'])) {
                session(['user' => $result['data']]);
            }
        }

        // Jika request berasal dari Inertia (halaman Pengaturan),
        // kembalikan redirect agar props di frontend otomatis terupdate.
        if ($request->header('X-Inertia')) {
            return back()->with('success', 'Profil berhasil diperbarui');
        }

        return response()->json($response->json(), $response->status());
    }
}
