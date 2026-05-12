<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
// use Illuminate\Support\Facades\Session;
use Inertia\Inertia;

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

    public function showLogin()
    {
        return Inertia::render('auth/login');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        // 1. Tembak API Express
        $response = Http::post('http://localhost:3000/api/auth/login', $request->all());

        if ($response->successful()) {
            $data = $response->json();

            // --- LOGIKA CERDAS DISINI ---

            // A. JIKA REQUEST DARI API/SCRAMBLE
            if ($request->wantsJson()) {
                // Berikan akses login tanpa peduli role (karena ini API murni)
                return response()->json([
                    'message' => 'Login Berhasil (API Mode)',
                    'user' => $data['user'],
                    'token' => $data['token']
                ], 200);
            }

            // B. JIKA REQUEST DARI BROWSER/INERTIA (Dashboard Admin)
            // Cek Role khusus untuk akses Dashboard
            if ($data['user']['role'] !== 'admin') {
                return back()->withErrors([
                    'email' => 'Akses ditolak. Halaman ini hanya untuk Administrator.'
                ]);
            }

            // Jika dia admin, simpan session dan lanjut ke dashboard
            session([
                'admin' => $data['user'],
                'access_token' => $data['token'],
                'is_logged_in' => true
            ]);

            return redirect()->intended('/dashboard');
        }

        // --- RESPON JIKA GAGAL (Salah Password/Email) ---
        if ($request->wantsJson()) {
            return response()->json(['message' => 'Kredensial salah.'], 401);
        }

        return back()->withErrors(['email' => 'Email atau password salah.']);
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

    // Tambahkan di dalam class AuthController

    public function updateProfile(Request $request)
    {
        // 1. Validasi input
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        // 2. Ambil token dari session atau bearer
        $token = session('access_token') ?? $request->bearerToken();

        if (!$token) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // 3. Ambil file dari request
        $file = $request->file('image');

        // 4. Forward file ke Express API Gateway
        // Kita gunakan attach() untuk mengirim file via multipart/form-data
        $response = Http::withToken($token)
            ->attach(
                'image', // Nama field yang diharapkan Express (multer)
                file_get_contents($file->getRealPath()),
                $file->getClientOriginalName()
            )
            ->post('http://localhost:3000/api/auth/profile/upload');

        if ($response->successful()) {
            return response()->json($response->json(), 200);
        }

        return response()->json([
            'message' => 'Gagal upload ke API Gateway',
            'detail' => $response->json()
        ], $response->status());
    }
}
