<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class PengajuanController extends Controller
{
    /**
     * =========================
     * TAB AJUAN (PENDING)
     * =========================
     */
    public function ajuan(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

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

        // FILTER PENDING
        $ajuan = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'pending';
        });

        // COUNT AKTIF
        $disetujui = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'aktif';
        });

        // COUNT DITOLAK
        $ditolak = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'ditolak';
        });

        return Inertia::render('pengajuanTabsAjuan', [
            'Ajuan' => count($ajuan),
            'Disetujui' => count($disetujui),
            'Ditolak' => count($ditolak),
            'cabangFromBackend' => array_values($ajuan),
        ]);
    }

    /**
     * =========================
     * TAB DISETUJUI
     * =========================
     */
    public function disetujui(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        $response = Http::withToken($token)->get("$baseUrl/cabang");

        if ($response->failed()) {
            return Inertia::render('pengajuanTabsDisetujui', [
                'Ajuan' => 0,
                'Disetujui' => 0,
                'Ditolak' => 0,
                'cabangFromBackend' => [],
            ]);
        }

        $cabangs = $response->json() ?? [];

        // FILTER AKTIF
        $disetujui = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'aktif';
        });

        // COUNT PENDING
        $ajuan = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'pending';
        });

        // COUNT DITOLAK
        $ditolak = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'ditolak';
        });

        return Inertia::render('pengajuanTabsDisetujui', [
            'Ajuan' => count($ajuan),
            'Disetujui' => count($disetujui),
            'Ditolak' => count($ditolak),
            'cabangFromBackend' => array_values($disetujui),
        ]);
    }

    /**
     * =========================
     * TAB DITOLAK
     * =========================
     */
    public function ditolak(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        $response = Http::withToken($token)->get("$baseUrl/cabang");

        if ($response->failed()) {
            return Inertia::render('pengajuanTabsDitolak', [
                'Ajuan' => 0,
                'Disetujui' => 0,
                'Ditolak' => 0,
                'cabangFromBackend' => [],
            ]);
        }

        $cabangs = $response->json() ?? [];

        // FILTER DITOLAK
        $ditolak = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'banned';
        });

        // COUNT PENDING
        $ajuan = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'pending';
        });

        // COUNT AKTIF
        $disetujui = array_filter($cabangs, function ($cabang) {
            return isset($cabang['status_approval']) &&
                   $cabang['status_approval'] === 'aktif';
        });

        return Inertia::render('pengajuanTabsDitolak', [
            'Ajuan' => count($ajuan),
            'Disetujui' => count($disetujui),
            'Ditolak' => count($ditolak),
            'cabangFromBackend' => array_values($ditolak),
        ]);
    }
}
