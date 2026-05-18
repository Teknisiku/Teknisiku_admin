<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Illuminate\Http\Request;

class TokoAdminController extends Controller
{
    public function index(Request $request)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        // 1. Ambil data toko dan cabang dari API Express
        $tokoResponse = Http::withToken($token)->get("$baseUrl/toko");
        $tokos = $tokoResponse->json() ?? [];

        $cabangResponse = Http::withToken($token)->get("$baseUrl/cabang");
        $cabangs = $cabangResponse->json() ?? [];

        // 2. Olah data (Mapping) di sisi server Laravel
        $formattedTokos = array_map(function ($toko) use ($cabangs) {
            $idTokoUtama = strtolower(trim($toko['id_toko'] ?? ''));

            // Filter cabang yang cocok dengan id_toko utama
            $cabangCocok = array_filter($cabangs, function ($c) use ($idTokoUtama) {
                $idTokoDiCabang = strtolower(trim($c['id_toko'] ?? ''));
                return $idTokoDiCabang === $idTokoUtama;
            });

            $jumlahCabang = count($cabangCocok);

            // Ambil nama owner asli dari properti toko atau relasi pengguna
            $namaOwnerAsli = $toko['nama_owner'] ?? $toko['pengguna']['nama'] ?? '';

            if (empty($namaOwnerAsli) && $jumlahCabang > 0) {
                // Jika di toko kosong, ambil dari cabang pertama yang cocok
                $cabangPertama = reset($cabangCocok); 
                $namaOwnerAsli = $cabangPertama['nama_owner'] ?? $cabangPertama['pengguna']['nama'] ?? $cabangPertama['id_owner'] ?? '';
            }

            // Potong string jika berupa UUID panjang agar layout rapi
            if (empty($namaOwnerAsli)) {
                $namaOwnerAsli = '-';
            } elseif (strlen($namaOwnerAsli) > 20 && str_contains($namaOwnerAsli, '-')) {
                $namaOwnerAsli = 'Owner (' . substr($namaOwnerAsli, 0, 8) . '...)';
            }

            return [
                'id_toko' => $toko['id_toko'] ?? '',
                'nama_toko' => $toko['nama_toko'] ?? '',
                'deskripsi' => $toko['deskripsi'] ?? '',
                'total_cabang' => $jumlahCabang,
                'nama_owner_toko' => $namaOwnerAsli,
            ];
        }, $tokos);

        // 3. Kirim data toko beserta data USER admin ke Inertia React
        return Inertia::render('daftartoko', [
            'user' => session('admin'), // Mengirim session admin agar Sidebar tidak error
            'daftarToko' => $formattedTokos // Mengirim data toko yang sudah di-mapping
        ]);
    }
}