<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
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

        // Ambil 5 transaksi terbaru untuk tabel
        $latestTransactions = array_slice($transactions, 0, 5);

        return Inertia::render('dashboard', [
            'totalUsers' => number_format($totalUsers),
            'totalShops' => number_format($totalShops),
            'totalBranches' => number_format($totalBranches), // Sekarang variabel sudah ada
            'totalInvoices' => number_format($totalInvoices),
            'latestTransactions' => $latestTransactions,
        ]);
    }
}
