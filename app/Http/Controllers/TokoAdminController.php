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

        try {
            // 1. Ambil semua data yang dibutuhkan (Toko, Cabang, dan Users)
            // Kita ambil semua user sekali saja untuk dijadikan "Kamus" di memori
            $tokoResponse = Http::withToken($token)->get("$baseUrl/toko");
            $tokos = $tokoResponse->json() ?? [];

            $cabangResponse = Http::withToken($token)->get("$baseUrl/cabang");
            $cabangs = $cabangResponse->json() ?? [];

            $allUsersRes = Http::withToken($token)->get("$baseUrl/user/all");
            $users = $allUsersRes->json() ?? [];

            // 2. Buat "User Map" (Kamus) untuk pencarian nama owner yang efisien
            // Formatnya: ['uuid-user-123' => 'Nama Owner']
            $userMap = [];
            foreach ($users as $u) {
                $id = $u['id_user'] ?? null;
                if ($id) {
                    $userMap[$id] = $u['nama'] ?? 'owner';
                }
                 // Debug: Pastikan userMap sudah terisi dengan benar sebelum lanjut ke mapping toko
            }

            // dd($userMap);

            // 3. Olah data (Mapping) Toko
            $formattedTokos = array_map(function ($toko) use ($cabangs, $userMap) {
                $idTokoUtama = strtolower(trim($toko['id_toko'] ?? ''));

                // Filter cabang yang memiliki id_toko yang sama
                $cabangCocok = array_filter($cabangs, function ($c) use ($idTokoUtama) {
                    return strtolower(trim($c['id_toko'] ?? '')) === $idTokoUtama;
                });

                $jumlahCabang = count($cabangCocok);

                // Tentukan ID Owner: Prioritas dari data Toko, Fallback ke Cabang pertama
                $idOwner = $toko['id_owner'] ?? $toko['pengguna']['id'] ?? '';

                if (empty($idOwner) && $jumlahCabang > 0) {
                    $cabangPertama = reset($cabangCocok);
                    $idOwner = $cabangPertama['id_owner'] ?? $cabangPertama['pengguna']['id'] ?? '';
                }

                // Ambil Nama Owner dari kamus userMap berdasarkan ID
                // Jika tidak ada di kamus, gunakan data nama yang ada di object toko/pengguna
                $namaOwner = $userMap[$idOwner] ?? ($toko['nama_owner'] ?? $toko['pengguna']['nama'] ?? '-');
                 // Debug: Pastikan ID Owner dan Nama Owner sudah benar
                return [
                    'id_toko'         => $toko['id_toko'] ?? '',
                    'nama_toko'       => $toko['nama_toko'] ?? '',
                    'deskripsi'       => $toko['deskripsi'] ?? '',
                    'total_cabang'    => $jumlahCabang,
                    'nama_owner_toko' => $namaOwner,
                    'id_owner_toko'   => $idOwner,
                    'cabang_list'     => array_values($cabangCocok)// Opsional: kirim daftar cabangnya juga

                ];
            }, $tokos);

            // 4. Kirim ke View Inertia
            return Inertia::render('daftartoko', [
                'user'        => session('admin'),
                'daftarToko'  => $formattedTokos
            ]);
        } catch (\Exception $e) {
            // Handle jika API mati atau token tidak valid
            return redirect()->back()->withErrors(['message' => 'Gagal mengambil data dari server API: ' . $e->getMessage()]);
        }
    }
}
