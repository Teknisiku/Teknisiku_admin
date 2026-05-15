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

        // 1. Ambil Data Pengguna
        $userResponse = Http::withToken($token)->get("$baseUrl/user/profile");
        $users = $userResponse->json() ?? [];
        $totalUsers = count($users);

        // 2. Ambil Data Transaksi & Hitung Cabang/Toko
        $transaksiResponse = Http::withToken($token)->get("$baseUrl/transaksi");
        $transactions = $transaksiResponse->json() ?? [];

        $totalInvoices = count($transactions);

        // --- PERBAIKAN DI SINI ---
        // Kita definisikan $totalShops dan $totalBranches secara eksplisit
        // Jika data toko/cabang ada di tabel terpisah, panggil API-nya.
        // Jika tidak, hitung unik dari data transaksi.
        $idsCabang = array_column($transactions, 'id_cabang');
        $totalShops = count(array_unique($idsCabang));
        $totalBranches = $totalShops; // Mendefinisikan variabel yang error tadi
        // -------------------------

        // --- PROSES DATA CHART PERTUMBUHAN (5 Bulan Terakhir) ---
        $growthData = [];
        for ($i = 4; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $monthName = $date->translatedFormat('M');
            $growthData[$monthName] = [
                'name' => $monthName,
                'users' => 0,
                'invoices' => 0,
                'total' => 0, // Akumulasi aktivitas untuk trend line
            ];
        }

        $processedShops = [];
        foreach ($users as $u) {
            if (empty($u['created_at'])) continue;
            $m = Carbon::parse($u['created_at'])->translatedFormat('M');
            if (isset($growthData[$m])) {
                $growthData[$m]['users']++;
                $growthData[$m]['total']++;
            }
        }

        foreach ($transactions as $t) {
            if (empty($t['created_at'])) continue;
            $m = Carbon::parse($t['created_at'])->translatedFormat('M');
            if (isset($growthData[$m])) {
                $growthData[$m]['invoices']++;
                $growthData[$m]['total']++;

                // Hitung pertumbuhan Toko & Cabang berdasarkan kemunculan pertama ID Cabang di transaksi
                if (!empty($t['id_cabang']) && !in_array($t['id_cabang'], $processedShops)) {
                    $processedShops[] = $t['id_cabang'];
                    $growthData[$m]['total'] += 2; // Menambahkan bobot pertumbuhan Toko & Cabang
                }
            }
        }

        // --- PROSES DATA SEGMENTASI USER (Circle Chart) ---
        $roleCounts = ['admin' => 0, 'user' => 0, 'owner' => 0, 'teknisi' => 0];
        foreach ($users as $u) {
            $r = strtolower($u['role'] ?? 'user');
            if (array_key_exists($r, $roleCounts)) $roleCounts[$r]++;
        }

        $roleData = [
            ['name' => 'Admin', 'value' => $roleCounts['admin'], 'color' => '#8b5cf6'],
            ['name' => 'User', 'value' => $roleCounts['user'], 'color' => '#3b82f6'],
            ['name' => 'Owner', 'value' => $roleCounts['owner'], 'color' => '#10b981'],
            ['name' => 'Teknisi', 'value' => $roleCounts['teknisi'], 'color' => '#ee7711'],
        ];

        // Ambil 5 transaksi terbaru untuk tabel
        $latestTransactions = array_slice($transactions, 0, 5);

        return Inertia::render('dashboard', [
            'totalUsers' => number_format($totalUsers),
            'totalShops' => number_format($totalShops),
            'totalBranches' => number_format($totalBranches), // Sekarang variabel sudah ada
            'totalInvoices' => number_format($totalInvoices),
            'latestTransactions' => $latestTransactions,
            'growthData' => array_values($growthData),
            'roleData' => $roleData,
        ]);
    }
}
