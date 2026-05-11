<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TokoController extends Controller
{
    // Pastikan port 3000 adalah port Express kamu
    private $gatewayUrl = 'http://localhost:3000/api/toko';

    public function index()
    {
        $response = Http::get($this->gatewayUrl);
        
        if ($response->successful()) {
            return response()->json($response->json(), 200);
        }

        return response()->json(['message' => 'Gagal mengambil data toko'], $response->status());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_toko'        => 'required|string',
            'deskripsi'        => 'nullable|string',
            'logo_toko'        => 'required|image|max:2048',
            // Gunakan 'file' karena ada PDF
            'surat_izin_usaha' => 'required|file|mimes:pdf,jpg,png,jpeg|max:2048',
        ]);

        return $this->sendToGateway('post', $this->gatewayUrl, $request);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_toko'        => 'sometimes|string',
            'deskripsi'        => 'nullable|string',
            // Ubah jadi nullable agar tidak wajib upload ulang saat update
            'logo_toko'        => 'required|image|max:2048',
            'surat_izin_usaha' => 'nullable|file|mimes:pdf,jpg,png,jpeg|max:2048',
        ]);

        // Mengirim POST ke endpoint update di Express
        return $this->sendToGateway('post', $this->gatewayUrl . '/' . $id, $request);
    }

    private function sendToGateway($method, $url, $request)
    {
        $token = session('access_token') ?? $request->bearerToken();
        $client = Http::withToken($token);

        // Lampirkan Logo jika ada
        if ($request->hasFile('logo_toko')) {
            $file = $request->file('logo_toko');
            $client->attach('logo_toko', file_get_contents($file->getRealPath()), $file->getClientOriginalName());
        }

        // Lampirkan Surat Izin jika ada
        if ($request->hasFile('surat_izin_usaha')) {
            $file = $request->file('surat_izin_usaha');
            $client->attach('surat_izin_usaha', file_get_contents($file->getRealPath()), $file->getClientOriginalName());
        }

        // Kirim data teks sisanya
        $response = $client->$method($url, $request->except(['logo_toko', 'surat_izin_usaha', '_token', '_method']));

        if ($response->successful()) {
            return response()->json([
                'message' => 'Berhasil memproses data toko.',
                'data' => $response->json()
            ], $response->status());
        }

        return response()->json([
            'message' => $response->json()['message'] ?? 'Gagal menghubungi server.',
            'errors' => $response->json()
        ], $response->status() == 0 ? 500 : $response->status());
    }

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