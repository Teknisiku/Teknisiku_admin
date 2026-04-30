<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Session;

class AuthController extends Controller
{

    public function index()
{
    // 1. Ambil data dari Express API Gateway
    $response = Http::get('http://localhost:3000/api/admin/profiles');

    // 2. Cek apakah request berhasil
    if ($response->successful()) {
        $users = $response->json(); // Ini akan berisi data dari tabel 'profiles' Supabase
    } else {
        $users = []; // Jika gagal, berikan array kosong agar tidak error
    }

    // 3. Kirim variabel $users ke view admin.users
    return view('admin.users', compact('users'));
}

    public function showLogin() {
        return view('auth.login');
    }

    public function login(Request $request) {

        // dd($request->all());
        // Validasi input
        $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        // Kirim data ke Express API Gateway untuk cek ke Supabase
        $response = Http::post('http://localhost:3000/api/auth/login', [
            'email' => $request->email,
            'password' => $request->password
        ]);

        if ($response->successful()) {
            // Simpan data admin ke session Laravel
            Session::put('admin', $response->json('user'));
            return redirect('admin/users');
        }

        return back()->withErrors(['msg' => 'Email atau Password salah!']);
    }

    public function logout() {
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
