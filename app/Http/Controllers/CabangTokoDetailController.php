<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CabangTokoDetailController extends Controller
{
    public function index($id)
    {
        try {
            $token = session('access_token');
            $baseUrl = 'http://localhost:3000/api';

            $fetchData = function($endpoint) use ($token, $baseUrl) {
                try {
                    $response = Http::withToken($token)->timeout(10)->get("$baseUrl/$endpoint");
                    if (!$response->successful()) {
                        Log::error("CabangTokoDetailController: Gagal fetch {$endpoint}. Status: " . $response->status());
                        return [];
                    }
                    $json = $response->json();
                    return $json['data'] ?? $json ?? [];
                } catch (\Exception $e) {
                    Log::error("CabangTokoDetailController: Exception fetch {$endpoint}. Pesan: " . $e->getMessage());
                    return [];
                }
            };

            // 1. Fetch Cabang dulu
            $allCabang = $fetchData('cabang');
            $cabang = collect($allCabang)->first(function($c) use ($id) {
                $cabangId = $c['id_cabang'] ?? $c['id'] ?? null;
                return $cabangId !== null && (string)$cabangId === (string)$id;
            });

            if (!$cabang) {
                Log::warning("CabangTokoDetailController: Cabang ID {$id} tidak ditemukan.");
                return redirect()->route('admin.cabangtoko')->with('error', 'Cabang tidak ditemukan atau akses ditolak.');
            }

            // 2. Jika cabang ditemukan, baru fetch data pendukung (parallel-ish logic)
            // Di Laravel kita bisa gunakan Http::pool jika ingin benar-benar paralel, 
            // tapi di sini kita fetch sekuensial saja agar simpel, namun dengan timeout lebih ketat.
            
            $allTeknisi = $fetchData('teknisi');
            $allTransaksi = $fetchData('transaksi');
            $allJasa = $fetchData('katalog-jasa');
            $allProduk = $fetchData('katalog-produk');

            // 3. Filter data yang berkaitan dengan id_cabang
            $teknisi = array_values(array_filter($allTeknisi, function($t) use ($id) {
                $cId = $t['id_cabang'] ?? $t['cabang']['id_cabang'] ?? null;
                return $cId !== null && (string)$cId === (string)$id;
            }));

            $transaksi = array_values(array_filter($allTransaksi, function($trx) use ($id) {
                $cId = $trx['id_cabang'] ?? null;
                return $cId !== null && (string)$cId === (string)$id;
            }));

            $jasa = array_values(array_filter($allJasa, function($j) use ($id) {
                $cId = $j['id_cabang'] ?? null;
                return $cId !== null && (string)$cId === (string)$id;
            }));

            $produk = array_values(array_filter($allProduk, function($p) use ($id) {
                $cId = $p['id_cabang'] ?? null;
                return $cId !== null && (string)$cId === (string)$id;
            }));

            // ... (lanjutkan ke perhitungan revenue dan render)

            // 3. Hitung Revenue & Rating dari data transaksi
            $totalRevenue = 0;
            $totalRating = 0;
            $countRating = 0;

            foreach ($transaksi as $trx) {
                $statusRaw = strtolower($trx['status_servis'] ?? '');
                if (!empty($statusRaw) && ($trx['total_bayar'] ?? 0) > 0) {
                    $totalRevenue += (float) ($trx['total_bayar'] ?? 0);
                }

                if (!empty($trx['skor_review'])) {
                    $totalRating += $trx['skor_review'];
                    $countRating++;
                }
            }

            $averageRating = $countRating > 0 ? round($totalRating / $countRating, 1) : 0;

            // 4. Format data for the view
            $formattedCabang = [
                'id_cabang' => $cabang['id_cabang'] ?? $cabang['id'] ?? '',
                'nama' => $cabang['nama_cabang'] ?? '-',
                'nama_toko' => $cabang['toko']['nama_toko'] ?? $cabang['nama_toko'] ?? null,
                'gambar' => $cabang['gambar'] ?? '-',
                'id_toko' => $cabang['id_toko'] ?? '',
                'alamat' => $cabang['alamat_lengkap'] ?? '-',
                'telepon' => $cabang['no_telp_cabang'] ?? '-',
                'email_cabang' => $cabang['email_cabang'] ?? '-',
                'koordinat_gps' => $cabang['koordinat_gps'] ?? '-',
                'status' => strtoupper($cabang['status_approval'] ?? 'PENDING'),
                'rating' => $averageRating,
                'total_review' => $countRating,
                'pendapatan_bulan_ini' => $totalRevenue,
                'teknisi' => array_map(function($t) {
                    return [
                        'id_user' => $t['id_user'] ?? '',
                        'nama' => $t['nama'] ?? $t['pengguna']['nama'] ?? '-',
                        'gambar' => $t['gambar'] ?? $t['pengguna']['gambar_profile'] ?? '-',
                        'email' => $t['email'] ?? $t['pengguna']['email'] ?? '-',
                        'deskripsi' => $t['spesialisasi'] ?? '-',
                    ];
                }, $teknisi),
                'jasa' => array_map(function($j) {
                    return [
                        'id_katalog_jasa' => $j['id_katalog_jasa'] ?? '',
                        'nama' => $j['nama_layanan'] ?? $j['nama_jasa'] ?? '-',
                        'harga' => $j['estimasi_harga'] ?? 0,
                        'garansi' => $j['garansi'] ?? '-',
                        'gambar' => $j['gambar'] ?? 'https://via.placeholder.com/80',
                    ];
                }, $jasa),
                'produk' => array_map(function($p) {
                    return [
                        'id_katalog_produk' => $p['id_katalog_produk'] ?? '',
                        'nama' => $p['nama_produk'] ?? '-',
                        'harga' => $p['estimasi_harga'] ?? 0,
                        'stok' => $p['stok'] ?? 0,
                        'garansi' => $p['garansi'] ?? '-',
                        'gambar' => $p['gambar'] ?? 'https://via.placeholder.com/80',
                    ];
                }, $produk),
                'transaksi' => array_map(function($trx) {
                    return [
                        'id_transaksi' => $trx['id_transaksi'] ?? '',
                        'tanggal_order' => $trx['created_at'] ?? '-',
                        'tipe_antrian' => $trx['tipe_antrian'] ?? '-',
                        'status_servis' => strtoupper($trx['status_servis'] ?? '-'),
                        'total_bayar' => $trx['total_bayar'] ?? 0,
                        'metode_bayar' => $trx['metode_pembayaran'] ?? '-',
                    ];
                }, $transaksi),
                'review' => array_values(array_filter(array_map(function($trx) {
                    if (empty($trx['skor_review'])) return null;

                    return [
                        'id_user' => $trx['id_user'] ?? '',
                        'nama' => $trx['nama_user'] ?? $trx['pengguna']['nama'] ?? 'Pelanggan',
                        'skor_review' => $trx['skor_review'] ?? 0,
                        'komentar_review' => $trx['komentar_review'] ?? '-',
                        'gambar_review' => $trx['gambar_review'] ?? null,
                        'created_at' => $trx['updated_at'] ?? $trx['created_at'] ?? '-',
                    ];
                }, $transaksi))),
            ];

            return Inertia::render('cabangtokodetail', [
                'user' => session('admin'),
                'cabang' => $formattedCabang
            ]);
        } catch (\Exception $e) {
            Log::error("Error pada CabangTokoDetailController: " . $e->getMessage());
            return redirect()->route('admin.cabangtoko')->with('error', 'Terjadi kesalahan internal: ' . $e->getMessage());
        }
    }
}
