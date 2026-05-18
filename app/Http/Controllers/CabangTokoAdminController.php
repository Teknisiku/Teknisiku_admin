<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CabangTokoAdminController extends Controller
{
    public function index(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        // Ambil data API
        $cabangResponse = Http::withToken($token)
            ->get("$baseUrl/cabang");

        $teknisiResponse = Http::withToken($token)
            ->get("$baseUrl/teknisi/teknisi");

        $cabangs = $cabangResponse->json() ?? [];
        $teknisis = $teknisiResponse->json() ?? [];

        // Pastikan array
        if (!is_array($cabangs)) {
            $cabangs = [];
        }

        if (!is_array($teknisis)) {
            $teknisis = [];
        }

        // Mapping data
        $formattedCabangs = array_map(function ($cabang) use ($teknisis) {

            $idCabang = strtolower(trim($cabang['id_cabang'] ?? ''));

            // Hitung teknisi
            $jumlahTeknisi = count(array_filter($teknisis, function ($teknisi) use ($idCabang) {

                $idCabangTeknisi = strtolower(trim($teknisi['id_cabang'] ?? ''));

                return $idCabangTeknisi === $idCabang;
            }));

            return [
                'id_cabang' => $cabang['id_cabang'] ?? '',
                'id_toko' => $cabang['id_toko'] ?? '',
                'nama_cabang' => $cabang['nama_cabang'] ?? '-',
                'alamat_lengkap' => $cabang['alamat_lengkap'] ?? '-',
                'status' => $cabang['status'] ?? 'aktif',
                'status_approval' => $cabang['status_approval'] ?? 'aktif',
                'total_teknisi' => $jumlahTeknisi,
            ];

        }, $cabangs);

        return Inertia::render('cabangtoko', [
            'user' => session('admin'),
            'daftarCabang' => $formattedCabangs,
        ]);
    }
}