<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class DetailTransaksiController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env(
            'GATEWAY_URL',
            'http://localhost:3000/api/detail-transaksi'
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
    // Tambahkan fungsi ini setelah fungsi index()
    public function getByTransaksi($idTransaksi) // Parameter ini menangkap {id} dari route
    {
        $token = session('access_token');

        // Meneruskan request ke Node.js dengan query parameter ?id_transaksi=...
        $response = Http::withToken($token)
            ->get("{$this->gatewayUrl}/filter", [
                'id_transaksi' => $idTransaksi 
            ]);

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    // POST
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_transaksi' => 'required|string',
            'id_katalog_jasa' => 'nullable|string',
            'id_katalog_produk' => 'nullable|string',
            'harga_produk' => 'required|numeric',
            'jumlah' => 'required|numeric'
        ]);

        if (empty($validated['id_katalog_jasa']) && empty($validated['id_katalog_produk'])) {
            return response()->json(['message' => 'Harus memilih jasa atau produk'], 400);
        }
        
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
            'harga_produk' => 'required|numeric',
            'jumlah' => 'required|numeric'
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
