<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TeknisiController extends Controller
{
    private $gatewayUrl = 'http://localhost:3000/api/teknisi/apply';

    /**
     * Daftar Jadi Teknisi
     *
     * Endpoint untuk mengupgrade akun user menjadi tenaga ahli (teknisi).
     *
     * @bodyParam id_cabang string uuid Required ID Cabang penempatan. Example: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
     * @bodyParam deskripsi string Required Deskripsi keahlian teknisi. Example: Spesialis perbaikan MacBook dan Laptop Gaming.
     * @bodyParam ijazah string Required URL file ijazah. Example: https://link-to-storage.com/ijazah.pdf
     * @bodyParam ktp string Required URL file KTP. Example: https://link-to-storage.com/ktp.jpg
     * @bodyParam sertifikat string URL file sertifikat pendukung. Example: https://link-to-storage.com/sertif.pdf
     */
    public function apply(Request $request)
    {
        // Validasi Laravel agar muncul di dokumentasi
        $request->validate([
            'id_cabang' => 'required|uuid',
            'deskripsi' => 'required|string',
            'ijazah'    => 'required|string',
            'ktp'       => 'required|string',
            'sertifikat'=> 'nullable|string',
        ]);

        $token = session('access_token');
        if (!$token) {
            return response()->json(['message' => 'Unauthorized. Silakan login kembali.'], 401);
        }

        // Tembak ke Express Gateway
        $response = Http::withToken($token)
            ->post($this->gatewayUrl, $request->only([
                'id_cabang', 'deskripsi', 'ijazah', 'ktp', 'sertifikat'
            ]));

        return response()->json($response->json(), $response->status());
    }
}
