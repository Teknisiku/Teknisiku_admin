<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group KatalogProduk
 * API untuk mengelola katalog produk.
 */
class KatalogProdukController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl =
            env('GATEWAY_URL', 'http://localhost:3000/api')
            . '/katalog-produk';
    }

    /**
     * List Semua Katalog Produk
     */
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

    /**
     * Tambah Katalog Produk
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_cabang' => 'required|string',
            'nama_produk' => 'required|string',
            'deskripsi' => 'required|string',
            'estimasi_harga' => 'required|numeric|min:0',
            'stok' => 'required|numeric|min:0',
            'status_produk' => 'required|string',
            'gambar' => 'required|image|mimes:jpg,jpeg,png|max:2048',
            'garansi' => 'required|string',
        ]);

        $token = session('access_token');

        $pendingRequest = Http::withToken($token)
            ->asMultipart();

        // Upload gambar
        if ($request->hasFile('gambar')) {

            $pendingRequest->attach(
                'gambar',
                file_get_contents($request->file('gambar')),
                $request->file('gambar')->getClientOriginalName()
            );
        }

        $response = $pendingRequest->post(
            $this->gatewayUrl,
            [
                'id_cabang' => $request->id_cabang,
                'nama_produk' => $request->nama_produk,
                'deskripsi' => $request->deskripsi,
                'estimasi_harga' => $request->estimasi_harga,
                'stok' => $request->stok,
                'status_produk' => $request->status_produk,
                'garansi' => $request->garansi,
            ]
        );

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Update Katalog Produk
     */
    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_produk' => 'required|string',
            'deskripsi' => 'required|string',
            'estimasi_harga' => 'required|numeric|min:0',
            'stok' => 'required|numeric',
            'status_produk' => 'required|string',
            'gambar' => 'required|image|mimes:jpg,jpeg,png|max:2048',
            'garansi' => 'required|string',
        ]);

        $token = session('access_token');

        $pendingRequest = Http::withToken($token)
            ->asMultipart();

        // Upload gambar baru
        if ($request->hasFile('gambar')) {

            $pendingRequest->attach(
                'gambar',
                file_get_contents($request->file('gambar')),
                $request->file('gambar')->getClientOriginalName()
            );
        }

        $response = $pendingRequest->patch(
            "{$this->gatewayUrl}/{$id}",
            [
                'nama_produk' => $request->nama_produk,
                'deskripsi' => $request->deskripsi,
                'estimasi_harga' => $request->estimasi_harga,
                'stok' => $request->stok,
                'status_produk' => $request->status_produk,
                'garansi' => $request->garansi,
            ]
        );

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Hapus Katalog Produk
     */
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