<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CabangTokoAdminController extends Controller
{
    public function index(Request $request)
    {
        // Ambil token login
        $token = session('access_token');

        // Ambil query id_toko
        $idToko = $request->query('id_toko');

        Log::info('CabangToko Request', [
            'id_toko' => $idToko,
        ]);

        // Endpoint API
        $apiUrl = 'http://localhost:3000/api/cabang';

        try {

            // Request API
            $response = Http::withToken($token)
                ->timeout(15)
                ->get($apiUrl);

            // Jika gagal
            if (!$response->successful()) {

                Log::error('API Cabang gagal', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return Inertia::render('cabangtoko', [
                    'user' => session('admin'),
                    'daftarCabang' => [],
                    'id_toko' => $idToko,
                    'error' => 'API gagal diakses',
                ]);
            }

        } catch (\Exception $e) {

            Log::error('Exception API Cabang', [
                'message' => $e->getMessage(),
            ]);

            return Inertia::render('cabangtoko', [
                'user' => session('admin'),
                'daftarCabang' => [],
                'id_toko' => $idToko,
                'error' => $e->getMessage(),
            ]);
        }

        // Decode JSON
        $json = $response->json();

        // Ambil data array
        if (isset($json['data']) && is_array($json['data'])) {

            $cabangs = $json['data'];

        } elseif (is_array($json)) {

            $cabangs = $json;

        } else {

            $cabangs = [];
        }

        // Mapping data
        $formattedCabangs = [];

        foreach ($cabangs as $cabang) {

            // Pastikan id_toko selalu terbaca
            $idTokoCabang =
                $cabang['id_toko']
                ?? $cabang['toko_id']
                ?? $cabang['idBrand']
                ?? '';

            // FILTER id_toko
            if (!empty($idToko)) {

                if ((string)$idTokoCabang !== (string)$idToko) {
                    continue;
                }
            }

            $formattedCabangs[] = [

                'id_cabang' =>
                    $cabang['id_cabang']
                    ?? $cabang['id']
                    ?? '',

                'id_toko' => $idTokoCabang,

                'nama_cabang' =>
                    $cabang['nama_cabang']
                    ?? '-',

                'no_telp_cabang' =>
                    $cabang['no_telp_cabang']
                    ?? '-',

                'alamat_lengkap' =>
                    $cabang['alamat_lengkap']
                    ?? '-',

                'koordinat_gps' =>
                    $cabang['koordinat_gps']
                    ?? '-',

                'status_approval' =>
                    $cabang['status_approval']
                    ?? 'pending',

                'status_toko' =>
                    $cabang['status_toko']
                    ?? true,

                'gambar' =>
                    $cabang['gambar']
                    ?? null,

                'total_teknisi' =>
                    isset($cabang['teknisi'])
                        ? count($cabang['teknisi'])
                        : ($cabang['total_teknisi'] ?? 0),

                'created_at' =>
                    $cabang['created_at']
                    ?? null,
            ];
        }

        Log::info('Cabang Setelah Filter', [
            'jumlah' => count($formattedCabangs),
        ]);

        // Render inertia
        return Inertia::render('cabangtoko', [

            'user' => session('admin'),

            'daftarCabang' => $formattedCabangs,

            'id_toko' => $idToko,
        ]);
    }
}