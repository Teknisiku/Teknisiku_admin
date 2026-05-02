<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Session;

class AuthController extends Controller
{

    public function index()
    {
        $token = session('access_token');

        // Kirim request ke Express dengan Bearer Token
        $response = Http::withToken($token)->get('http://localhost:3000/api/admin/profiles');

        if ($response->successful()) {
            $users = $response->json();
        } else {
            // Jika gagal (token salah/expired), arahkan balik ke login
            return redirect('/login')->withErrors(['msg' => 'Sesi habis, silakan login ulang.']);
        }

        return view('admin.users', compact('users'));
    }

    public function showLogin()
    {
        return view('auth.login');
    }

    public function login(Request $request)
    {
        $response = Http::post('http://localhost:3000/api/auth/login', [
            'email' => $request->email,
            'password' => $request->password
        ]);

        if ($response->successful()) {
            $data = $response->json();

            // PASTIKAN INI TERISI
            session([
                'admin' => $data['user'],
                'access_token' => $data['session']['access_token']
            ]);

            // Simpan session secara permanen sebelum redirect
            $request->session()->put('is_logged_in', true);
            $request->session()->save();

            return redirect()->intended('/admin/users');
        }

        return back()->withErrors(['email' => 'Gagal konek ke Gateway']);
    }

    public function logout()
    {
        Session::forget('admin');
        return redirect('/login');
    }

    public function store(Request $request)
    {
        // 1. Ambil input
        $credentials = $request->only('email', 'password');

        // 2. Kirim ke Express API Gateway
        $response = Http::post('http://localhost:3000/api/auth/login', $credentials);

        // 3. Jika Express bilang OK
        if ($response->successful()) {
            // Simpan data ke session secara manual agar Laravel tahu kita sudah login
            session(['admin_user' => $response->json('user')]);

            return redirect()->intended('/admin/users');
        }

        // 4. Jika gagal, baru kasih pesan error tadi
        return back()->withErrors([
            'email' => 'Email atau password salah di sistem Supabase.',
        ]);
    }
}
