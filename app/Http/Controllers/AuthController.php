<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Session;

/**
 * @group Authentication
 *
 * API untuk manajemen akses user TeknisiKu.
 */
class AuthController extends Controller
{
    /**
     * Tampilkan daftar user (Admin Only)
     */
    public function index()
    {
        $token = session('access_token');

        // Kirim request ke Express dengan Bearer Token
        $response = Http::withToken($token)->get('http://localhost:3000/api/admin/profiles');

        if ($response->successful()) {
            $users = $response->json();
        } else {
            return redirect('/login')->withErrors(['msg' => 'Sesi habis, silakan login ulang.']);
        }

        return view('admin.users', compact('users'));
    }

    /**
     * Tampilkan halaman login (Web)
     */
    public function showLogin()
    {
        return view('auth.login');
    }

    /**
     * Login ke sistem
     *
     * Endpoint ini digunakan oleh aplikasi Web maupun API (Scramble).
     *
     * @bodyParam email string required Example: rikoadityazaki@gmail.com
     * @bodyParam password string required Example: r2212416
     */
    public function login(Request $request)
    {
        // Validasi standar Laravel (Tanpa rule 'example' di dalam array)
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $response = Http::post('http://localhost:3000/api/auth/login', [
            'email' => $request->email,
            'password' => $request->password
        ]);

        if ($response->successful()) {
            $data = $response->json();

            // Simpan data ke session Laravel
            session([
                'admin' => $data['user'],
                'access_token' => $data['session']['access_token']
            ]);

            $request->session()->put('is_logged_in', true);
            $request->session()->save();

            // Respon otomatis untuk Scramble/API
            if ($request->wantsJson()) {
                return response()->json($data);
            }

            return redirect()->intended('/admin/users');
        }

        return $request->wantsJson()
            ? response()->json(['message' => 'Gagal konek ke Gateway'], 401)
            : back()->withErrors(['email' => 'Email atau password salah.']);
    }

    /**
     * Registrasi User Baru
     *
     * @bodyParam nama string required Example: Riko Aditya
     * @bodyParam email string required Example: riko@example.com
     * @bodyParam password string required Example: password123
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string',
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        $response = Http::post('http://localhost:3000/api/auth/register', $request->all());

        if ($response->successful()) {
            return $request->wantsJson()
                ? response()->json($response->json(), 201)
                : redirect()->intended('/admin/users');
        }

        return back()->withErrors(['email' => 'Pendaftaran gagal di sistem Supabase.']);
    }

    /**
     * Logout
     */
    public function logout()
    {
        Session::forget(['admin', 'access_token', 'is_logged_in']);
        return redirect('/login');
    }
}
