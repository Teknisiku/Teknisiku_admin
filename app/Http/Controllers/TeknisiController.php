<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class TeknisiController extends Controller
{
    /**
     * Daftar Jadi Teknisi
     *
     * @bodyParam id_cabang string uuid Required ID Cabang. Example: c0000000-0000-0000-0000-000000000001
     * @bodyParam deskripsi string Required Deskripsi keahlian. Example: Ahli MacBook M-Series.
     * @bodyParam ijazah string Required URL file ijazah.
     * @bodyParam ktp string Required URL file KTP.
     */
    public function apply(Request $request)
    {
        $request->validate([
            'id_cabang' => 'required|uuid',
            'deskripsi' => 'required|string',
            'ijazah'    => 'required|string',
            'ktp'       => 'required|string',
            'sertifikat'=> 'nullable|string',
        ]);

        $token = session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Tembak ke Express Gateway
        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/teknisi/apply', $request->all());

        return response()->json($response->json(), $response->status());
    }
}
