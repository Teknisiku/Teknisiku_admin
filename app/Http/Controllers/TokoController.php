<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TokoController extends Controller
{
    private $gatewayUrl = 'http://localhost:3000/api/auth/toko';

    // Mendapatkan semua data toko
    public function index()
    {
        $response = Http::get($this->gatewayUrl);
        
        if ($response->successful()) {
            return response()->json($response->json(), 200);
        }

        return response()->json(['message' => 'Gagal mengambil data toko'], $response->status());
    }

    // Menyimpan Toko Baru (POST)
    public function store(Request $request)
    {
        $request->validate([
            'nama_toko'        => 'required|string',
            'deskripsi'        => 'nullable|string',
            'logo_toko'        => 'required|image|max:2048',
            'surat_izin_usaha' => 'required|image|mimes:pdf,jpg,png,jpeg|max:2048',
        ]);

        return $this->sendToGateway('post', $this->gatewayUrl, $request);
    }

    // Mengupdate Toko (PATCH)
    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_toko'        => 'required|string',
            'deskripsi'        => 'nullable|string',
            'logo_toko'        => 'nullable|image|max:2048',
            'surat_izin_usaha' => 'nullable|image|mimes:pdf,jpg,png,jpeg|max:2048',
        ]);

        return $this->sendToGateway('patch', $this->gatewayUrl . '/' . $id, $request);
    }

    // Fungsi Helper untuk Handle Multipart Request ke Express
    private function sendToGateway($method, $url, $request)
    {
        $token = session('access_token') ?? $request->bearerToken();
        $client = Http::withToken($token);

        if ($request->hasFile('logo_toko')) {
            $file = $request->file('logo_toko');
            $client->attach('logo_toko', file_get_contents($file->getRealPath()), $file->getClientOriginalName());
        }

        if ($request->hasFile('surat_izin_usaha')) {
            $file = $request->file('surat_izin_usaha');
            $client->attach('surat_izin_usaha', file_get_contents($file->getRealPath()), $file->getClientOriginalName());
        }

        $response = $client->$method($url, $request->except(['logo_toko', 'surat_izin_usaha', '_token', '_method']));

        // Mengembalikan respon JSON, bukan redirect back()
        if ($response->successful()) {
            return response()->json([
                'message' => 'Berhasil memproses data toko.',
                'data' => $response->json() // Meneruskan data dari Express
            ], $response->status());
        }

        return response()->json([
            'message' => $response->json()['message'] ?? 'Gagal menghubungi server.',
            'errors' => $response->json()
        ], $response->status() == 0 ? 500 : $response->status());
    }

    // Menghapus Toko (DELETE)
    public function destroy($id)
    {
        $token = session('access_token') ?? request()->bearerToken();
        $response = Http::withToken($token)->delete($this->gatewayUrl . '/' . $id);
        
        if ($response->successful()) {
            return response()->json(['message' => 'Toko berhasil dihapus.'], 200);
        }
        
        return response()->json([
            'message' => $response->json()['message'] ?? 'Gagal menghapus toko.'
        ], $response->status());
    }
}