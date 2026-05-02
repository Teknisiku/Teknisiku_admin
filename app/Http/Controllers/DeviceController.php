<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Device Management
 *
 * API untuk mengelola perangkat laptop/hardware milik user TeknisiKu.
 * Semua request diteruskan ke Express API Gateway.
 */
class DeviceController extends Controller
{
    /**
     * List Semua Perangkat Saya
     *
     * Mengambil daftar perangkat yang didaftarkan oleh user yang sedang login.
     */
    public function index()
    {
        $token = session('access_token');
        $response = Http::withToken($token)->get('http://localhost:3000/api/perangkat');

        return response()->json($response->json(), $response->status());
    }

    /**
     * Tambah Perangkat Baru
     *
     * @bodyParam nama string required Nama perangkat. Example: Laptop Lenovo Legion
     * @bodyParam deskripsi string Deskripsi kerusakan. Example: Keyboard mati sebagian
     * @bodyParam merk string Merk perangkat. Example: Lenovo
     * @bodyParam model string Seri/Model. Example: Legion 5
     * @bodyParam serial_number string Nomor seri perangkat. Example: LNV12345678
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string',
            'deskripsi' => 'nullable|string',
            'merk' => 'nullable|string',
            'model' => 'nullable|string',
            'serial_number' => 'nullable|string',
        ]);

        $token = session('access_token');
        $response = Http::withToken($token)->post('http://localhost:3000/api/perangkat', $request->all());

        return response()->json($response->json(), $response->status());
    }

/**
     * Update Data Perangkat
     *
     * Gunakan ini untuk mengubah informasi perangkat atau status perbaikan.
     *
     * @urlParam id string required ID UUID Perangkat.
     * @bodyParam nama string Example: Laptop Lenovo Legion (Updated)
     * @bodyParam deskripsi string Example: Sudah dibongkar, perlu ganti switch
     * @bodyParam merk string Example: Lenovo
     * @bodyParam model string Example: Legion 5 Pro
     * @bodyParam status string Status perbaikan (menunggu/proses/selesai). Example: proses
     */
    public function update(Request $request, $id)
    {
        // Pakai 'sometimes' agar user tidak wajib mengisi semua field saat update
        $request->validate([
            'nama' => 'sometimes|string',
            'deskripsi' => 'sometimes|string',
            'merk' => 'sometimes|string',
            'model' => 'sometimes|string',
            'status' => 'sometimes|string',
        ]);

        $token = session('access_token');
        $response = Http::withToken($token)->put("http://localhost:3000/api/perangkat/{$id}", $request->all());

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Perangkat
     *
     * @urlParam id string required ID UUID Perangkat.
     */
    public function destroy($id)
    {
        $token = session('access_token');
        $response = Http::withToken($token)->delete("http://localhost:3000/api/perangkat/{$id}");

        return response()->json($response->json(), $response->status());
    }
}
