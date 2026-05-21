<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class PengajuanController extends Controller
{
    public function ajuan()
    {
        $response = Http::get(
            'http://localhost:3000/api/cabang'
        );

        $allCabang = $response->json() ?? [];

        $cabang = collect($allCabang)
            ->where('status_approval', 'pending')
            ->values()
            ->toArray();

        return Inertia::render('pengajuanTabsAjuan', [
            'cabangFromBackend' => $cabang,
            'Ajuan' => count($cabang),
            'Disetujui' => 0,
            'Ditolak' => 0,
        ]);
    }
}