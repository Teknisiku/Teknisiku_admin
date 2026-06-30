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

        $response = Http::withToken($token)->get("$baseUrl/cabang?all=true");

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
                   $cabang['status_approval'] === 'banned';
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

        $response = Http::withToken($token)->get("$baseUrl/cabang?all=true");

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
                   $cabang['status_approval'] === 'banned';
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

        $response = Http::withToken($token)->get("$baseUrl/cabang?all=true");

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

    /**
     * =========================
     * DETAIL PENGAJUAN
     * =========================
     */
    public function detail(Request $request, $id)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';
        $fromStatus = $request->query('from', 'pending'); // Ambil dari query param

        // Fetch data from multiple API endpoints
        $fetchData = function($endpoint) use ($token, $baseUrl) {
            $response = Http::withToken($token)->get("$baseUrl/$endpoint");
            $json = $response->json();
            return $json['data'] ?? $json ?? [];
        };

        $allCabang = $fetchData('cabang?all=true');
        $allToko = $fetchData('toko');
        $allUsers = $fetchData('user/all');

        // Cari cabang berdasarkan ID
        $cabang = collect($allCabang)->first(function($c) use ($id) {
            return (string)($c['id_cabang'] ?? $c['id'] ?? '') === (string)$id;
        });

        if (!$cabang) {
            return redirect()->route('admin.pengajuan')->with('error', 'Cabang tidak ditemukan.');
        }

        // Cari toko terkait
        $toko = collect($allToko)->first(function($t) use ($cabang) {
            return (string)($t['id_toko'] ?? $t['id'] ?? '') === (string)($cabang['id_toko'] ?? '');
        }) ?? [];

        // Cari owner terkait
        $owner = collect($allUsers)->first(function($u) use ($cabang) {
            return (string)($u['id_user'] ?? $u['id'] ?? '') === (string)($cabang['id_owner'] ?? '');
        }) ?? [];

        return Inertia::render('pengajuanDetail', [
            'cabang' => $cabang,
            'toko' => $toko,
            'owner' => $owner,
            'fromStatus' => $fromStatus,
            'auth' => [
                'user' => session('admin')
            ]
        ]);
    }

    /**
     * =========================
     * SETUJUI / AKTIF
     * =========================
     */
    public function approve($id)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';
        $apiStatus = 'aktif';

        // 1. Ambil detail cabang dulu untuk mendapatkan id_owner
        $cabangResponse = Http::withToken($token)->get("$baseUrl/cabang/$id");
        $cabangData = $cabangResponse->json();
        
        // 2. Update status cabang menjadi aktif
        $response = Http::withToken($token)
            ->asMultipart()
            ->post("$baseUrl/cabang/update/$id", [
                'status_approval' => $apiStatus,
                'status_toko' => 'false'
            ]);

        if ($response->successful()) {
            // 3. Jika berhasil, update role pengguna menjadi 'owner'
            $idOwner = $cabangData['id_owner'] ?? null;
            if ($idOwner) {
                Http::withToken($token)->post("$baseUrl/user/update-role/$idOwner", [
                    'role' => 'owner'
                ]);

                // 4. Kirim notifikasi ke pengguna
                Http::withToken($token)->post("$baseUrl/notifikasi/kirim", [
                    'id_user' => $idOwner,
                    'title' => 'Pengajuan Cabang Disetujui',
                    'body' => 'Selamat! Pengajuan kemitraan cabang Anda telah disetujui.',
                    'type' => 'pengajuan_cabang_approved',
                    'relation_id' => $id
                ]);
            }

            return redirect()->route('admin.pengajuan')->with('success', 'Cabang berhasil disetujui dan pengguna telah menjadi Owner.');
        }

        return back()->with('error', 'Gagal menyetujui cabang.');
    }

    /**
     * =========================
     * PENDING
     * =========================
     */
    public function pendingStatus($id)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';
        $apiStatus = 'pending';

        $response = Http::withToken($token)
            ->asMultipart()
            ->post("$baseUrl/cabang/update/$id", [
                'status_approval' => $apiStatus
            ]);

        // dd([
        //     'target_id' => $id,
        //     'new_status' => $apiStatus,
        //     'api_response' => $response->json(),
        //     'status_code' => $response->status()
        // ]);

        if ($response->successful()) {
            return redirect()->route('admin.pengajuan')->with('success', 'Cabang dikembalikan ke pending.');
        }

        return back()->with('error', 'Gagal mengubah status ke pending.');
    }

    /**
     * =========================
     * BAN / DITOLAK
     * =========================
     */
    public function ban($id)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';
        $apiStatus = 'banned';

        // 1. Ambil detail cabang dulu untuk mendapatkan id_owner
        $cabangResponse = Http::withToken($token)->get("$baseUrl/cabang/$id");
        $cabangData = $cabangResponse->json();

        // 2. Update status cabang menjadi banned
        $response = Http::withToken($token)
            ->asMultipart()
            ->post("$baseUrl/cabang/update/$id", [
                'status_approval' => $apiStatus
            ]);

        if ($response->successful()) {
            // 3. Kirim notifikasi penolakan ke pengguna
            $idOwner = $cabangData['id_owner'] ?? null;
            if ($idOwner) {
                Http::withToken($token)->post("$baseUrl/notifikasi/kirim", [
                    'id_user' => $idOwner,
                    'title' => 'Pengajuan Cabang Ditolak',
                    'body' => 'Maaf, pengajuan kemitraan cabang Anda belum dapat disetujui saat ini.',
                    'type' => 'pengajuan_cabang_rejected',
                    'relation_id' => $id
                ]);
            }

            return redirect()->route('admin.pengajuan')->with('success', 'Cabang berhasil di-ban / ditolak.');
        }

        return back()->with('error', 'Gagal mem-ban cabang.');
    }
}
