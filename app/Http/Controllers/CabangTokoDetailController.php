<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class CabangTokoDetailController extends Controller
{
    public function index($id)
    {
        $token = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        // 1. Fetch data from multiple API endpoints
        $fetchData = function($endpoint) use ($token, $baseUrl) {
            $response = Http::withToken($token)->get("$baseUrl/$endpoint");
            $json = $response->json();
            return $json['data'] ?? $json ?? [];
        };

        $allCabang = $fetchData('cabang');
        $allTeknisi = $fetchData('teknisi');
        $allTransaksi = $fetchData('transaksi');
        $allJasa = $fetchData('katalog-jasa');
        $allProduk = $fetchData('katalog-produk');

        // 2. Filter data by id_cabang and RESET KEYS using array_values
        $cabang = collect($allCabang)->first(function($c) use ($id) {
            return ($c['id_cabang'] ?? $c['id'] ?? '') === $id;
        });

        if (!$cabang) {
            return redirect()->route('admin.cabangtoko')->with('error', 'Cabang tidak ditemukan.');
        }

        $teknisi = array_values(array_filter($allTeknisi, function($t) use ($id) {
            return ($t['id_cabang'] ?? '') === $id;
        }));

        $transaksi = array_values(array_filter($allTransaksi, function($trx) use ($id) {
            return ($trx['id_cabang'] ?? '') === $id;
        }));

        $jasa = array_values(array_filter($allJasa, function($j) use ($id) {
            return ($j['id_cabang'] ?? '') === $id;
        }));

        $produk = array_values(array_filter($allProduk, function($p) use ($id) {
            return ($p['id_cabang'] ?? '') === $id;
        }));

        // 3. Hitung Revenue & Rating dari data transaksi
        $totalRevenue = 0;
        $totalRating = 0;
        $countRating = 0;

        foreach ($transaksi as $trx) {
            // Hitung Revenue (Transaksi yang masuk ke pendapatan)
            $statusRaw = strtolower($trx['status_servis'] ?? '');

            // Masukkan status 'selesai', 'proses', atau 'dalam antrian' (sesuaikan jika hanya ingin yang selesai)
            // Untuk sementara kita masukkan semua yang ada nilainya agar tidak kosong
            if (!empty($statusRaw) && ($trx['total_bayar'] ?? 0) > 0) {
                $totalRevenue += (float) ($trx['total_bayar'] ?? 0);
            }

            // Hitung Overall Rating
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
            'gambar' => $cabang['gambar'] ?? '-',
            'id_toko' => $cabang['id_toko'] ?? '',
            'alamat' => $cabang['alamat_lengkap'] ?? '-',
            'telepon' => $cabang['no_telp_cabang'] ?? '-',
            'email_cabang' => $cabang['email_cabang'] ?? '-',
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
                    'nama' => $j['nama_jasa'] ?? '-',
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
    }
}
