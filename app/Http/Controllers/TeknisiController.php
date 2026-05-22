<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TeknisiController extends Controller
{
    /**
     * Daftar Jadi Teknisi
     * @requestBody multipart/form-data
     */
    public function apply(Request $request)
    {
        // 1. Semua dibuat 'required' agar Scramble otomatis memunculkan input file
        $request->validate([
            'id_cabang'  => ['required', 'uuid'],
            'deskripsi'  => ['required', 'string'],
            'ijazah'     => ['required', 'file', 'mimes:pdf', 'max:2048'],
            'ktp'        => ['required', 'file', 'mimes:pdf', 'max:2048'],
            'sertifikat' => ['required', 'file', 'mimes:pdf', 'max:2048'],
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $api = Http::withToken($token);

        // 2. Lampirkan semua file (Sekrawang Sertifikat juga wajib)
        $api->attach('ijazah', file_get_contents($request->file('ijazah')), $request->file('ijazah')->getClientOriginalName());
        $api->attach('ktp', file_get_contents($request->file('ktp')), $request->file('ktp')->getClientOriginalName());
        $api->attach('sertifikat', file_get_contents($request->file('sertifikat')), $request->file('sertifikat')->getClientOriginalName());

        // 3. Kirim data teks ke Express Gateway
        $response = $api->post('http://localhost:3000/api/teknisi/apply', [
            'id_cabang' => $request->id_cabang,
            'deskripsi' => $request->deskripsi,
        ]);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Ambil data teknisi (Berdasarkan ID Teknisi atau Semua)
     */
    public function index($id = null)
    {
        $token = session('access_token') ?? request()->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Jika ada ID, tambahkan ke URL
        $url = 'http://localhost:3000/api/teknisi' . ($id ? '/' . $id : '');

        $response = Http::withToken($token)->get($url);

        return response()->json($response->json(), $response->status());
    }

    /**
     * ── FUNGSI BARU: AMBIL DETAIL TEKNISI BERDASARKAN ID USER ────────────────
     * Digunakan oleh Admin untuk melihat berkas & profil lengkap teknisi
     * * @urlParam userId string uuid Required ID User (UUID). Example: 123e4567-e89b-12d3-a456-426614174000
     */
    public function showByUserId($userId)
    {
        $token = session('access_token') ?? request()->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        try {
            // Tembak ke endpoint khusus user di Express gateway
            $response = Http::withToken($token)->get("http://localhost:3000/api/teknisi/user/{$userId}");

            if ($response->failed()) {
                return response()->json([
                    'message' => $response->json()['message'] ?? 'Gagal memuat detail teknisi'
                ], $response->status());
            }

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gagal terhubung ke Gateway Teknisi',
                'error' => $e->getMessage()
            ], 503);
        }
    }

    /**
     * Update Data Teknisi
     *
     * * Update informasi teknisi. Field 'id_user', 'id_teknisi', dan dokumen legal tidak dapat diubah.
     * @urlParam id string uuid Required ID Teknisi. Example: c0000000-0000-0000-0000-000000000001
     * @bodyParam id_cabang string uuid ID Cabang baru jika pindah cabang.
     * @bodyParam deskripsi string Deskripsi keahlian terbaru.
     */
    public function update(Request $request, $id)
    {
        // 1. Validasi ketat: Hanya izinkan deskripsi dan id_cabang
        $validated = $request->validate([
            'id_cabang' => 'nullable|uuid',
            'deskripsi' => 'nullable|string|max:1000',
        ]);

        // 2. Ambil token dari session atau bearer
        $token = session('access_token') ?? $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Token tidak ditemukan'], 401);
        }

        try {
            // 3. Tembak ke Express Gateway
            $response = Http::withToken($token)
                ->patch("http://localhost:3000/api/teknisi/{$id}", $validated);

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gagal terhubung ke Gateway Teknisi',
                'error' => $e->getMessage()
            ], 503);
        }
    }

    /**
     * Hapus Teknisi
     *
     * * Menghapus data teknisi dan mengembalikan role pengguna tersebut menjadi 'user'.
     * * @urlParam id string uuid Required ID Teknisi. Example: c0000000-0000-0000-0000-000000000001
     */
    public function destroy($id)
    {
        $token = session('access_token') ?? request()->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Tembak ke Express dengan method DELETE
        $response = Http::withToken($token)
            ->delete("http://localhost:3000/api/teknisi/{$id}");

        return response()->json($response->json(), $response->status());
    }
}