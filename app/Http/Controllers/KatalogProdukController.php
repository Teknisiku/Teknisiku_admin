<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class KatalogProdukController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env(
            'GATEWAY_URL',
            'http://localhost:3000/api/katalog-produk'
        );
    }

    // GET
    public function index()
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get($this->gatewayUrl);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    // POST
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_cabang' => 'required|string',
            'nama_produk' => 'required|string',
            'deskripsi' => 'nullable|string',
            'estimasi_harga' => 'required|numeric',
            'stok' => 'required|numeric',
            'status_produk' => 'required|string',
            'gambar' => 'nullable|string',
            'garansi' => 'required|string'
        ]);

        $token = session('access_token');

        $response = Http::withToken($token)
            ->post($this->gatewayUrl, $validated);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    // PATCH
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'nama_produk' => 'sometimes|string',
            'deskripsi' => 'sometimes|string',
            'estimasi_harga' => 'sometimes|numeric',
            'stok' => 'sometimes|numeric',
            'status_produk' => 'sometimes|string',
            'garansi' => 'sometimes|string'
        ]);

        $token = session('access_token');

        $response = Http::withToken($token)
            ->patch("{$this->gatewayUrl}/{$id}", $validated);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    // DELETE
    public function destroy($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->delete("{$this->gatewayUrl}/{$id}");

        return response()->json(
            $response->json(),
            $response->status()
        );
    }
}