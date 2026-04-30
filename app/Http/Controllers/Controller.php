<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;

abstract class Controller
{

    public function testKoneksi()
    {
        // Mengambil data dari Express (bukan langsung ke Supabase)
        $response = Http::get('http://localhost:3000/api/admin/profiles');

        // Mengembalikan data ke layar untuk pengecekan
        return $response->json();
    }

    public function getUsers()
    {
        $response = Http::get('http://localhost:3000/api/admin/profiles');
        return view('admin.users', ['users' => $response->json()]);
    }   //
}
