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
            // Simpan ke session admin dan user agar sinkron dengan shared props
            session(['admin' => $userData]);
            session(['user'  => $userData]);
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
        // Ubah gambar_profile jadi nullable agar user bisa ganti nama tanpa ganti foto
        $request->validate([
            'nama' => 'required|string|max:255',
            'gambar_profile' => 'nullable|file|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // 2. Siapkan Request ke Express
        // Gunakan asMultipart() jika ada file agar format pengiriman konsisten
        $api = Http::withToken($token)->asMultipart();

        // Data yang akan dikirim (selain file)
        $payload = [
            'nama'    => $request->nama,
        ];

        if ($request->hasFile('gambar_profile')) {
            // PENTING: Harus di-reassign ke variabel $api
            $api = $api->attach(
                'gambar_profile',
                file_get_contents($request->file('gambar_profile')),
                $request->file('gambar_profile')->getClientOriginalName()
            );
        }

        $response = $api->post($this->gatewayUrl, $payload);

        // Jika API Gateway gagal, kembalikan error ke Inertia
        if ($response->failed()) {
            if ($request->header('X-Inertia')) {
                return back()->withErrors([
                    'nama' => $response->json()['message'] ?? 'Gagal menghubungi server API.'
                ]);
            }
        }

        // Update Session jika update berhasil
        if ($response->successful()) {
            $result = $response->json();
            if (isset($result['data'])) {
                // Update kedua session key agar data di sidebar & profil langsung berubah
                session(['admin' => $result['data']]);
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

    /**
     * Delete Profile Picture
     */
    public function deleteProfilePicture(Request $request)
    {
        $token = session('access_token');
        if (!$token) return back()->withErrors(['message' => 'Unauthorized']);

        $response = Http::withToken($token)->delete($this->gatewayUrl);

        if ($response->successful()) {
            $result = $response->json();
            if (isset($result['data'])) {
                // Update session agar UI langsung berubah
                session(['admin' => $result['data']]);
                session(['user' => $result['data']]);
            }
            return back()->with('success', 'Foto profil berhasil dihapus');
        }

        return back()->withErrors([
            'message' => $response->json()['message'] ?? 'Gagal menghapus foto profil.'
        ]);
    }

    /**
     * Change Password
     */
    public function changePassword(Request $request)
    {
        $request->validate([
            'password' => 'required|string|min:6|confirmed',
        ]);

        $token = session('access_token');

        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/user/change-password', [
                'password' => $request->password,
            ]);

        if ($request->header('X-Inertia')) {
            return back()->with('success', 'Password berhasil diperbarui');
        }

        return response()->json($response->json(), $response->status());
    }
}
