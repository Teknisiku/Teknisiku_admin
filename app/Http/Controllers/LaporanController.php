<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class LaporanController extends Controller
{
    public function index()
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get('http://localhost:3000/api/laporan');

        return response()->json($response->json(), $response->status());
    }

    public function show($id)
    {
        $token = session('access_token');

        $response = Http::withToken($token)
            ->get("http://localhost:3000/api/laporan/{$id}");

        return response()->json($response->json(), $response->status());
    }
}
