<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CabangTokoAdminController extends Controller
{
    public function index(Request $request)
    {
        $token = session('access_token');
        $idToko = $request->query('id_toko');
        $baseUrl = 'http://localhost:3000/api';

        try {
            // 1. Ambil data Cabang
            $cabangResponse = Http::withToken($token)->timeout(15)->get("$baseUrl/cabang");
            $cabangJson = $cabangResponse->json();
            $cabangs = $cabangJson['data'] ?? $cabangJson ?? [];

            // 2. Ambil data Teknisi (Hanya untuk keperluan Count)
            $teknisiResponse = Http::withToken($token)->get("$baseUrl/teknisi");
            $teknisiJson = $teknisiResponse->json();
            $listTeknisi = $teknisiJson['data'] ?? $teknisiJson ?? [];

            // 3. Buat Peta Perhitungan (Count Map)
            // Kita hitung berapa kali id_cabang muncul di tabel teknisi
            $teknisiPerCabang = [];
            foreach ($listTeknisi as $t) {
                $idCabangTeknisi = $t['cabang']['nama_cabang'] ?? null;
                if ($idCabangTeknisi) {
                    if (!isset($teknisiPerCabang[$idCabangTeknisi])) {
                        $teknisiPerCabang[$idCabangTeknisi] = 0;
                    }
                    $teknisiPerCabang[$idCabangTeknisi]++;
                }
            }

            // dd($teknisiPerCabang);

            // 4. Mapping data Cabang untuk dikirim ke Frontend
            $formattedCabangs = [];
            foreach ($cabangs as $cabang) {
                $idTokoCabang = $cabang['id_toko'] ?? $cabang['toko_id'] ?? '';

                if (!empty($idToko) && (string)$idTokoCabang !== (string)$idToko) {
                    continue;
                }

                // Ambil nama cabang dari data loop saat ini untuk dijadikan KEY pencarian
                $namaCabangAktif = $cabang['nama_cabang'] ?? '';

                $idCabangAktif = $cabang['id_cabang'] ?? $cabang['id'] ?? '';

                $formattedCabangs[] = [
                    'id_cabang'       => $idCabangAktif,
                    'id_toko'         => $idTokoCabang,
                    'nama_cabang'     => $namaCabangAktif,
                    'no_telp_cabang'  => $cabang['no_telp_cabang'] ?? '-',
                    'alamat_lengkap'  => $cabang['alamat_lengkap'] ?? '-',
                    'koordinat_gps'   => $cabang['koordinat_gps'] ?? '-',
                    'status_approval' => $cabang['status_approval'] ?? 'pending',
                    'status_toko'     => $cabang['status_toko'] ?? true,
                    'gambar'          => $cabang['gambar'] ?? null,

                    // PERBAIKAN: Gunakan $namaCabangAktif sebagai key untuk mengambil angka dari peta
                    'total_teknisi'   => $teknisiPerCabang[$namaCabangAktif] ?? 0,

                    'created_at'      => $cabang['created_at'] ?? null,
                ];
            }

            // 5. Render ke Inertia (React)
            return Inertia::render('cabangtoko', [
                'user'         => session('admin'),
                'daftarCabang' => $formattedCabangs,
                'id_toko'      => $idToko,
            ]);
        } catch (\Exception $e) {
            Log::error('Exception API Cabang: ' . $e->getMessage());
            return Inertia::render('cabangtoko', [
                'user'         => session('admin'),
                'daftarCabang' => [],
                'id_toko'      => $idToko,
                'error'        => 'Gagal memuat data: ' . $e->getMessage(),
            ]);
        }
    }
}
