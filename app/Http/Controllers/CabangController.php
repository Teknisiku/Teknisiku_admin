<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class CabangController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api') . '/cabang';
    }

    /**
     * List Semua Cabang
     */
    public function index()
    {
        $token = session('access_token');

        if (!$token) {
            return response()->json(['message' => 'Unauthorized: Token tidak ditemukan.'], 401);
        }

        $response = Http::withToken($token)->get($this->gatewayUrl);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Tambah Cabang Baru 
     * @bodyParam id_toko string required ID Toko.
     * @bodyParam id_owner string required ID Owner.
     * @bodyParam nama_cabang string required Nama Cabang.
     * @bodyParam no_telp_cabang string required Nomor Telepon.
     * @bodyParam alamat_lengkap string required Alamat.
     * @bodyParam koordinat_gps string required Koordinat GPS.
     * @bodyParam gambar file required Foto cabang (Maks 2MB).
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_toko'        => 'required|string',
            'id_owner'       => 'required|string',
            'nama_cabang'    => 'required|string',
            'no_telp_cabang' => 'required|string',
            'alamat_lengkap' => 'required|string',
            'koordinat_gps'  => 'nullable|string',
            'gambar'         => 'required|image|mimes:jpg,jpeg,png|max:10240',
        ]);

        $token = session('access_token');
        $pendingRequest = Http::withToken($token)->asMultipart();


        if ($request->hasFile('gambar')) {
            $pendingRequest->attach(
                'gambar',
                file_get_contents($request->file('gambar')),
                $request->file('gambar')->getClientOriginalName()
            );
        }

        $payload = $request->only([
            'id_toko', 
            'id_owner', 
            'nama_cabang', 
            'no_telp_cabang', 
            'alamat_lengkap', 
            'koordinat_gps'
        ]);

        $response = $pendingRequest->post($this->gatewayUrl, $payload);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Data Cabang 
     * @bodyParam nama_cabang string required Nama Cabang.
     * @bodyParam no_telp_cabang string required Nomor Telepon.
     * @bodyParam alamat_lengkap string required Alamat.
     * @bodyParam koordinat_gps string required Koordinat.
     * @bodyParam status_approval string required Status Approval.
     * @bodyParam status_toko boolean required Status Aktif Cabang.
     * @bodyParam gambar file required Foto cabang baru (Maks 2MB).
     */
    public function update(Request $request, $id)
    {

        $request->validate([
            'nama_cabang'     => 'required|string',
            'no_telp_cabang'  => 'required|string',
            'alamat_lengkap'  => 'required|string',
            'koordinat_gps'   => 'required|string',
            'status_approval' => 'required|string',
            'status_toko'     => 'required', 
            'gambar'          => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $token = session('access_token');
        
        $pendingRequest = Http::withToken($token)->asMultipart();

        if ($request->hasFile('gambar')) {
            $pendingRequest->attach(
                'gambar',
                file_get_contents($request->file('gambar')),
                $request->file('gambar')->getClientOriginalName()
            );
        }


        $payload = $request->except(['gambar']);
        
        $payload['status_toko'] = filter_var($request->status_toko, FILTER_VALIDATE_BOOLEAN);

        $response = $pendingRequest->post("{$this->gatewayUrl}/update/{$id}", $payload);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Cabang 
     */
    public function destroy($id)
    {
        $token = session('access_token');

        if (!$token) {
            return response()->json(['message' => 'Unauthorized: Token tidak ditemukan.'], 401);
        }

        $response = Http::withToken($token)->delete("{$this->gatewayUrl}/{$id}");

        return response()->json($response->json(), $response->status());
    }


    public function getDetailWithStats($id)
    {
        $token = session('access_token');
        
        // Memanggil endpoint baru yang kita buat di Express.js
        $response = Http::withToken($token)
            ->get("{$this->gatewayUrl}/{$id}/detail");

        return response()->json($response->json(), $response->status());
    }
}