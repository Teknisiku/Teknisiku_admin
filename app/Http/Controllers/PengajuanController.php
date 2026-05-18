<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class PengajuanController extends Controller
{
    public function ajuan(Request $request)
    {
        $token = session('access_token');

        $baseUrl = 'http://localhost:3000/api';

        $response = Http::withToken($token)
            ->get("$baseUrl/cabang");

        // DEBUG DULU
        // dd($response->json());

        $cabangs = $response->json() ?? [];

        // FILTER PENDING
        $ajuan = array_filter($cabangs, function ($cabang) {
            return $cabang['status_approval'] === 'pending';
        });

        return Inertia::render('pengajuanTabsAjuan', [

            'Ajuan' => count($ajuan),

            'Disetujui' => 0,

            'Ditolak' => 0,

            'cabangFromBackend' => array_values($ajuan),

        ]);
    }
}