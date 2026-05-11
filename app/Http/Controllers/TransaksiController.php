<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TransaksiController extends Controller
{
    /**
     * Ambil Riwayat Transaksi
     * (Otomatis memfilter jika login sebagai user biasa)
     */
    public function index()
    {
        $token = session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->get('http://localhost:3000/api/transaksi');

        return response()->json($response->json(), $response->status());
    }

    /**
     * Detail Transaksi
     */
    public function show($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get("http://localhost:3000/api/transaksi/{$id}");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Buat Transaksi Baru
     * @bodyParam id_perangkat string uuid Required ID Perangkat user.
     * @bodyParam id_cabang string uuid Required ID Cabang tujuan.
     * @bodyParam id_teknisi string uuid Required ID Teknisi yang dipilih.
     * @bodyParam tipe_antrian string Required (regular/express).
     * @bodyParam metode_bayar string Required (cash/transfer).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_perangkat' => 'required|uuid',
            'id_cabang'    => 'required|uuid',
            'id_teknisi'   => 'required|uuid',
            'tipe_antrian' => 'required|in:regular,express',
            'metode_bayar' => 'required|string',
            'total_bayar'  => 'nullable|numeric'
        ]);

        $token = session('access_token');

        // Kirim data ke Express Gateway
        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/transaksi', $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Transaksi
     * Digunakan untuk update status (oleh teknisi/admin) atau review (oleh user).
     * @urlParam id string uuid Required ID Transaksi.
     */
    public function update(Request $request, $id)
    {
        // Validasi sesuai tipe data di database
        $validated = $request->validate([
            'tipe_antrian'    => 'nullable|string',
            'status_servis'   => 'nullable|string',
            'total_bayar'    => 'nullable|numeric',
            'metode_bayar'   => 'nullable|string',
            'kode_qr'        => 'nullable|string',
            'skor_review'    => 'nullable|integer|min:1|max:5',
            'komentar_review' => 'nullable|string',
            'gambar_review'  => 'nullable|string',
        ]);

        $token = session('access_token');

        $response = Http::withToken($token)
            ->patch("http://localhost:3000/api/transaksi/{$id}", $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Transaksi
     * Menghapus data transaksi dan meriset status perangkat terkait.
     * @urlParam id string uuid Required ID Transaksi.
     */
    public function destroy($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->delete("http://localhost:3000/api/transaksi/{$id}");

        return response()->json($response->json(), $response->status());
    }
}
