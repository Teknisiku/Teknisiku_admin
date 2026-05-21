<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class PengajuanController extends Controller
{
    /**
     * Menampilkan daftar pengajuan cabang dengan status pending secara independent.
     */
    public function ajuan(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        // Mengambil data dari API Gateway
        $response = Http::withToken($token)->get("$baseUrl/cabang");

        if ($response->failed()) {
            return Inertia::render('pengajuanTabsAjuan', [
                'Ajuan' => 0,
                'Disetujui' => 0,
                'Ditolak' => 0,
                'cabangFromBackend' => [],
            ]);
        }

        $cabangs = $response->json() ?? [];

        // Filter data yang statusnya 'pending' saja
        $ajuan = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) && $cabang['status_approval'] === 'pending';
        });

        // Merender pengajuanTabsAjuan secara langsung sebagai halaman utama
        return Inertia::render('pengajuanTabsAjuan', [
            'Ajuan' => count($ajuan),
            'Disetujui' => 0,
            'Ditolak' => 0,
            'cabangFromBackend' => array_values($ajuan),
        ]);
    }
}
