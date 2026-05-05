<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
// use Illuminate\Support\Facades\Session;

class AuthController extends Controller
{
    public function index(Request $request)
    {
        // Ambil token dari session (Web) atau Bearer (API/Scramble)
        $token = session('access_token') ?? $request->bearerToken();

        if (!$token) {
            return $request->wantsJson()
                ? response()->json(['message' => 'Token tidak ditemukan.'], 401)
                : redirect('/login')->withErrors(['msg' => 'Sesi habis.']);
        }

        // Pastikan URL menyertakan prefix /api/auth sesuai struktur Express
        $response = Http::withToken($token)->get('http://localhost:3000/api/auth/admin/pengguna');

        // Debugging jika gagal
        if (!$response->successful()) {
            return $request->wantsJson()
                ? response()->json([
                    'message' => 'Express menolak request',
                    'detail' => $response->json()
                ], $response->status())
                : back()->withErrors(['msg' => 'Gagal memuat data pengguna.']);
        }

        $users = $response->json();

        return $request->wantsJson()
            ? response()->json($users)
            : view('admin.users', compact('users'));
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $response = Http::post('http://localhost:3000/api/auth/login', $request->all());

        if ($response->successful()) {
            $data = $response->json();
            $accessToken = $data['token'] ?? null;

            session([
                'admin' => $data['user'],
                'access_token' => $accessToken,
                'is_logged_in' => true
            ]);

            return $request->wantsJson()
                ? response()->json($data)
                : redirect()->intended('/admin/users');
        }

        return $request->wantsJson()
            ? response()->json(['message' => 'Login gagal.'], 401)
            : back()->withErrors(['email' => 'Kredensial salah.']);
    }

    public function logout(Request $request)
    {
        // Pastikan menggunakan Auth bawaan Laravel
        \Illuminate\Support\Facades\Auth::logout();

        // Hapus session agar benar-benar bersih
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login')->with('status', 'Berhasil logout.');
    }

    public function showLogin()
    {
        // Pastikan kamu punya file resources/views/auth/login.blade.php
        return view('auth.login');
    }
}
