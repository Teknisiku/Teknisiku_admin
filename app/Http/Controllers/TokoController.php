<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TokoController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = rtrim(env('GATEWAY_URL', 'http://localhost:3000/api/toko'), '/');
    }

    public function index()
    {
        try {
            $response = Http::get($this->gatewayUrl);
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gateway tidak merespon'], 503);
        }
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_toko' => 'required|string|max:255',
            'logo_toko' => 'nullable|file|image|max:2048',
            'deskripsi' => 'nullable|string',
            'surat_izin_usaha' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:2048',
        ]);

        try {
            $pendingRequest = Http::asMultipart()->timeout(60); // Timeout lebih lama untuk upload

            if ($request->hasFile('logo_toko')) {
                $pendingRequest->attach(
                    'logo_toko', 
                    fopen($request->file('logo_toko')->getRealPath(), 'r'), 
                    $request->file('logo_toko')->getClientOriginalName()
                );
            }

            if ($request->hasFile('surat_izin_usaha')) {
                $pendingRequest->attach(
                    'surat_izin_usaha', 
                    fopen($request->file('surat_izin_usaha')->getRealPath(), 'r'), 
                    $request->file('surat_izin_usaha')->getClientOriginalName()
                );
            }

            $response = $pendingRequest->post($this->gatewayUrl, [
                'nama_toko' => $request->nama_toko,
                'deskripsi' => $request->deskripsi ?? '',
            ]);

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error("Laravel Gateway Error: " . $e->getMessage());
            return response()->json(['message' => 'Gagal menghubungi service backend'], 503);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $pendingRequest = Http::asMultipart()->timeout(60);

            if ($request->hasFile('logo_toko')) {
                $pendingRequest->attach('logo_toko', fopen($request->file('logo_toko')->getRealPath(), 'r'), $request->file('logo_toko')->getClientOriginalName());
            }

            if ($request->hasFile('surat_izin_usaha')) {
                $pendingRequest->attach('surat_izin_usaha', fopen($request->file('surat_izin_usaha')->getRealPath(), 'r'), $request->file('surat_izin_usaha')->getClientOriginalName());
            }

            // Spoofing PATCH via POST karena PHP/Node multipart sering bermasalah di PATCH murni
            $response = $pendingRequest->post("{$this->gatewayUrl}/{$id}?_method=PATCH", [
                'nama_toko' => $request->nama_toko,
                'deskripsi' => $request->deskripsi,
            ]);

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal update data'], 503);
        }
    }

    public function destroy($id)
    {
        try {
            $response = Http::delete("{$this->gatewayUrl}/{$id}");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal menghapus data'], 503);
        }
    }
}