<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/**
 * @group Master Data
 * API untuk mengelola hubungan antara Cabang Toko dengan Platform Laptop.
 */
class TokoPlatformController extends Controller
{
    protected $gatewayUrl;

    public function __construct()
    {
        $this->gatewayUrl = env('GATEWAY_URL', 'http://localhost:3000/api') . '/toko-platform';
    }

    public function index()
    {
        $response = Http::get($this->gatewayUrl);
        return response()->json($response->json(), $response->status());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_toko' => 'required|uuid',
            'id_platform' => 'required|uuid',
        ]);
        $response = Http::post($this->gatewayUrl, $validated);
        return response()->json($response->json(), $response->status());
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'id_platform' => 'required|uuid',
        ]);
        $response = Http::patch("{$this->gatewayUrl}/{$id}", $validated);
        return response()->json($response->json(), $response->status());
    }

    public function destroy($id)
    {
        $response = Http::delete("{$this->gatewayUrl}/{$id}");
        return response()->json($response->json(), $response->status());
    }
}

