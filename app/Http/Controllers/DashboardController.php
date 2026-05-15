<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Illuminate\Support\Carbon;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        // 1. Ambil semua data dari API (Backend Express.js)
        $allUsersRes = Http::withToken($token)->get("$baseUrl/user/all");
        $users = $allUsersRes->json() ?? [];
        // dd($users); // Debug: Pastikan data user sudah benar masuk ke DashboardController

        $transaksiResponse = Http::withToken($token)->get("$baseUrl/transaksi");
        $transactions = $transaksiResponse->json() ?? [];

        $tokoResponse = Http::withToken($token)->get("$baseUrl/toko");
        $tokos = $tokoResponse->json() ?? [];

        $cabangResponse = Http::withToken($token)->get("$baseUrl/cabang");
        $cabangs = $cabangResponse->json() ?? [];

        // 2. Tentukan Titik Acuan Tanggal Terbaru (Anchor Point)
        // Gabungkan semua created_at untuk mencari data yang paling baru (misal data Juni)
        $allTimestamps = array_filter(array_merge(
            array_column($users, 'created_at'),
            array_column($transactions, 'created_at'),
            array_column($tokos, 'created_at'),
            array_column($cabangs, 'created_at')
        ));

        $latestDate = !empty($allTimestamps)
            ? Carbon::parse(max($allTimestamps))
            : Carbon::now();

        // 3. Inisialisasi Rentang 6 Bulan Berdasarkan Data Terbaru
        $growthData = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = (clone $latestDate)->subMonths($i);
            $monthKey = $date->format('m-Y'); // Key unik agar tidak tertukar tahun
            $monthName = $date->translatedFormat('M');

            $growthData[$monthKey] = [
                'name' => $monthName,
                'total' => 0,
            ];
        }

        // 4. Akumulasi Seluruh Data ke Dalam Grafik
        $collections = [$users, $transactions, $tokos, $cabangs];
        foreach ($collections as $collection) {
            foreach ($collection as $item) {
                if (!empty($item['created_at'])) {
                    $itemDate = Carbon::parse($item['created_at'])->format('m-Y');
                    // Hanya hitung jika masuk dalam rentang 6 bulan yang sudah diinisialisasi
                    if (isset($growthData[$itemDate])) {
                        $growthData[$itemDate]['total']++;
                    }
                }
            }
        }

        // 5. Hitung Segmentasi User (Donut Chart)
        $roleCounts = ['admin' => 0, 'user' => 0, 'owner' => 0, 'teknisi' => 0];
        foreach ($users as $u) {
            $role = strtolower($u['role'] ?? 'user');
            if (array_key_exists($role, $roleCounts)) {
                $roleCounts[$role]++;
            }
        }

        $roleData = [
            ['name' => 'ADMIN', 'value' => $roleCounts['admin'], 'color' => '#8b5cf6'],
            ['name' => 'USER', 'value' => $roleCounts['user'], 'color' => '#3b82f6'],
            ['name' => 'OWNER', 'value' => $roleCounts['owner'], 'color' => '#10b981'],
            ['name' => 'TEKNISI', 'value' => $roleCounts['teknisi'], 'color' => '#ee7711'],
        ];

        // 6. Return Data ke Frontend Inertia
        return Inertia::render('dashboard', [
            'totalUsers' => count($users),
            'totalShops' => count($tokos),
            'totalBranches' => count($cabangs),
            'totalInvoices' => count($transactions),
            'latestTransactions' => array_slice($transactions, 0, 5), // Ambil 5 data terbaru saja
            'growthData' => array_values($growthData), // Reset key jadi array numerik untuk Recharts
            'roleData' => $roleData,
        ]);
    }
}
