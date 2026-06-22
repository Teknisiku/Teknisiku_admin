<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class JamOperasionalController extends Controller
{
    /**
     * List Data Jam Operasional
     */
    public function index(Request $request)
    {

        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->get('http://localhost:3000/api/jam_operasional');

        return response()->json($response->json(), $response->status());
    }

    /**
     * Tambah Jam Operasional
     * @bodyParam id_cabang string uuid Required ID Cabang.
     * @bodyParam hari string Required Hari (Senin, Selasa, dsb).
     * @bodyParam jam_buka string Required Jam buka (cth: 08:00:00).
     * @bodyParam jam_tutup string Required Jam tutup (cth: 17:00:00).
     * @bodyParam is_libur boolean Required Status libur (true/false).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_cabang' => 'required|uuid',
            'hari'      => 'required|string',
            'jam_buka'  => 'required|string',
            'jam_tutup' => 'required|string',
            'is_libur'  => 'required|boolean',
        ]);

        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        // Kirim data ke Express Gateway (Node.js)
        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/jam_operasional', $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Update Jam Operasional
     * @bodyParam id_cabang string uuid ID Cabang.
     * @bodyParam hari string Hari (Senin, Selasa, dsb).
     * @bodyParam jam_buka string Jam buka (cth: 08:00:00).
     * @bodyParam jam_tutup string Jam tutup (cth: 17:00:00).
     * @bodyParam is_libur boolean Status libur (true/false).
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'id_cabang' => 'nullable|uuid',
            'hari'      => 'nullable|string',
            'jam_buka'  => 'nullable|string',
            'jam_tutup' => 'nullable|string',
            'is_libur'  => 'nullable|boolean',
        ]);

        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->put("http://localhost:3000/api/jam_operasional/{$id}", $validated);

        return response()->json($response->json(), $response->status());
    }

    /**
     * Hapus Jam Operasional
     */
    public function destroy(Request $request, $id)
    {
        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->delete("http://localhost:3000/api/jam_operasional/{$id}");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Get Jam Operasional by Cabang (7 days)
     */
    public function getByCabang(Request $request, $id_cabang)
    {
        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->get("http://localhost:3000/api/jam_operasional/cabang/{$id_cabang}");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Bulk Upsert Jam Operasional by Cabang (7 days)
     * @bodyParam days array Required Array of { hari, jam_buka, jam_tutup, is_libur }
     */
    public function bulkUpdate(Request $request, $id_cabang)
    {
        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $response = Http::withToken($token)
            ->post("http://localhost:3000/api/jam_operasional/cabang/{$id_cabang}", $request->all());

        return response()->json($response->json(), $response->status());
    }

    /**
     * Get Status Buka/Tutup untuk semua cabang
     */
    public function status(Request $request)
    {
        $token = $request->bearerToken() ?? session('access_token');
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $idCabang = $request->query('id_cabang');
        $url = "http://localhost:3000/api/jam_operasional/status";
        if ($idCabang) {
            $url .= "?id_cabang={$idCabang}";
        }

        $response = Http::withToken($token)->get($url);
        return response()->json($response->json(), $response->status());
    }
}