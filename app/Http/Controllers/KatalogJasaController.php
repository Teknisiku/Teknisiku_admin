<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group KatalogJasa
 * API untuk mengelola katalog jasa.
 */
class KatalogJasaController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl =
            env('GATEWAY_URL', 'http://localhost:3000/api')
            . '/katalog-jasa';
    }

    /**
     * List Semua Katalog Jasa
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
     * Tambah Katalog Jasa
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_cabang' => 'required|string',
            'nama_layanan' => 'required|string',
            'estimasi_harga' => 'required',
            'deskripsi' => 'required|string',
            'status_jasa' => 'required|string',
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
                'nama_layanan' => $request->nama_layanan,
                'estimasi_harga' => $request->estimasi_harga,
                'deskripsi' => $request->deskripsi,
                'status_jasa' => $request->status_jasa,
                'garansi' => $request->garansi,
            ]
        );

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Update Katalog Jasa
     */
    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_layanan' => 'sometimes|string',
            'estimasi_harga' => 'sometimes',
            'deskripsi' => 'nullable|string',
            'status_jasa' => 'sometimes|string',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'garansi' => 'sometimes|string',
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

        $response = $pendingRequest->post(
            "{$this->gatewayUrl}/{$id}?_method=PATCH",
            [
                'nama_layanan' => $request->nama_layanan,
                'estimasi_harga' => $request->estimasi_harga,
                'deskripsi' => $request->deskripsi,
                'status_jasa' => $request->status_jasa,
                'garansi' => $request->garansi,
            ]
        );

        return response()->json(
            $response->json(),
            $response->status()
        );
    }

    /**
     * Hapus Katalog Jasa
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