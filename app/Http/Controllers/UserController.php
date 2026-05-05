<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Data Management
 *
 * API untuk mengelola profil user dan data perangkat TeknisiKu.
 * Semua data diambil melalui Express API Gateway.
 */
class UserController extends Controller
{
    /**
     * Ambil Semua Profil
     *
     * Mengambil daftar seluruh user dari tabel 'profiles' di Supabase.
     */
    public function getAllProfiles()
    {
        $token = session('access_token');

        $response = Http::withToken($token)->get('http://localhost:3000/api/admin/profiles');

        return response()->json($response->json(), $response->status());
    }

    /**
     * Ambil Detail Profil
     *
     * @urlParam id string required ID UUID User. Example: 780c7...
     */
    public function getProfileById($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)->get("http://localhost:3000/api/admin/profiles/{$id}");

        return response()->json($response->json(), $response->status());
    }

    /**
     * Ambil Perangkat Saya
     *
     * Mengambil daftar perangkat yang dimiliki oleh user yang sedang login.
     */
    public function getMyDevices()
    {
        $token = session('access_token');

        $response = Http::withToken($token)->get('http://localhost:3000/api/admin/devices');

        return response()->json($response->json(), $response->status());
    }
}
