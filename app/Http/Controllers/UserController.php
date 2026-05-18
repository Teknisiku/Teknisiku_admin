<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class UserController extends Controller
{
    private $gatewayUrl  = 'http://localhost:3000/api/user/profile';
    private $allUsersUrl = 'http://localhost:3000/api/user/all';

    public function indexAdmin(Request $request)   { return $this->renderUserTabs($request, 'admin',   'penggunaTabsAdmin');   }
    public function indexUser(Request $request)    { return $this->renderUserTabs($request, 'user',    'penggunaTabsUser');    }
    public function indexTeknisi(Request $request) { return $this->renderUserTabs($request, 'teknisi', 'penggunaTabsTeknisi'); }
    public function indexOwner(Request $request)   { return $this->renderUserTabs($request, 'owner',   'penggunaTabsOwner');   }

    private function renderUserTabs(Request $request, $role, $componentName)
    {
        $token = session('access_token');

        if (!$token) {
            return redirect()->route('login')->withErrors(['message' => 'Silakan login terlebih dahulu.']);
        }

        $response = Http::withToken($token)
            ->timeout(10)
            ->get($this->allUsersUrl);

        if ($response->failed()) {
            \Log::error('UserController: Gagal ambil data users', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);
            return back()->withErrors(['message' => 'Gagal mengambil daftar pengguna dari API Gateway.']);
        }

        $allUsers = $response->json() ?? [];

        // Helper: paksa konversi stdClass/object ke array (rekursif)
        $toArray = fn($val) => is_object($val)
            ? json_decode(json_encode($val), true)
            : (is_array($val) ? $val : []);

        // Ambil current user dari session dengan aman
        $sessionAdmin = $toArray(session('admin'));

        if (isset($sessionAdmin['data'])) {
            $currentUser = is_array($sessionAdmin['data'])
                ? $sessionAdmin['data']
                : $toArray($sessionAdmin['data']);
        } elseif (isset($sessionAdmin['id'])) {
            $currentUser = $sessionAdmin;
        } else {
            $sessionUser = $toArray(session('user'));
            $currentUser = $sessionUser['data'] ?? $sessionUser ?? [];
        }

        $currentId = $currentUser['id'] ?? null;

        // Hitung badge per-role
        $adminCount = $penggunaCount = $teknisiCount = $ownerCount = 0;

        foreach ($allUsers as $u) {
            $u = $toArray($u);
            $r = strtolower($u['role'] ?? '');
            if ($r === 'admin')                         $adminCount++;
            elseif ($r === 'user' || $r === 'pengguna') $penggunaCount++;
            elseif ($r === 'teknisi')                   $teknisiCount++;
            elseif ($r === 'owner')                     $ownerCount++;
        }

        // Filter sesuai tab aktif
        $filteredUsers = array_filter($allUsers, function ($u) use ($role, $toArray) {
            $u        = $toArray($u);
            $userRole = strtolower($u['role'] ?? '');
            if ($role === 'user' || $role === 'pengguna') {
                return $userRole === 'user' || $userRole === 'pengguna';
            }
            return $userRole === $role;
        });

        // Paksa akun sendiri ke baris pertama
        usort($filteredUsers, function ($a, $b) use ($currentId, $toArray) {
            if (empty($currentId)) return 0;
            $aId = $toArray($a)['id'] ?? null;
            $bId = $toArray($b)['id'] ?? null;
            if ($aId == $currentId) return -1;
            if ($bId == $currentId) return 1;
            return 0;
        });

        // Tambahkan flag is_self & pastikan semua item array
        $finalUsers = array_map(function ($u) use ($currentId, $toArray) {
            $u            = $toArray($u);
            $u['is_self'] = !empty($currentId) && (($u['id'] ?? null) == $currentId);
            return $u;
        }, array_values($filteredUsers));

        \Log::info('UserController renderUserTabs', [
            'role'        => $role,
            'currentId'   => $currentId,
            'totalAll'    => count($allUsers),
            'totalFilter' => count($finalUsers),
        ]);

        return Inertia::render($componentName, [
            'user'             => $currentUser,
            'Admin'            => $adminCount,
            'Pengguna'         => $penggunaCount,
            'Teknisi'          => $teknisiCount,
            'Owner'            => $ownerCount,
            'usersFromBackend' => $finalUsers,
        ]);
    }

    public function getProfiles(Request $request)
    {
        $token = session('access_token');

        if (!$token) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Silakan login terlebih dahulu (Token tidak ditemukan)'
            ], 401);
        }

        $response = Http::withToken($token)->timeout(10)->get($this->gatewayUrl);

        if ($response->successful()) {
            $userData = $response->json();
            session(['admin' => $userData]);
            session(['user'  => $userData]);
        }

        return response()->json($response->json(), $response->status());
    }

    public function updateProfile(Request $request)
    {
        $request->validate([
            'nama'           => 'required|string|max:255',
            'gambar_profile' => 'nullable|file|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $api     = Http::withToken($token)->asMultipart();
        $payload = ['nama' => $request->nama];

        if ($request->hasFile('gambar_profile')) {
            $api = $api->attach(
                'gambar_profile',
                file_get_contents($request->file('gambar_profile')),
                $request->file('gambar_profile')->getClientOriginalName()
            );
        }

        $response = $api->post($this->gatewayUrl, $payload);

        if ($response->failed() && $request->header('X-Inertia')) {
            return back()->withErrors([
                'nama' => $response->json()['message'] ?? 'Gagal menghubungi server API.'
            ]);
        }

        if ($response->successful() && isset($response->json()['data'])) {
            session(['admin' => $response->json()['data']]);
            session(['user'  => $response->json()['data']]);
        }

        if ($request->header('X-Inertia')) {
            return back()->with('success', 'Profil berhasil diperbarui');
        }

        return response()->json($response->json(), $response->status());
    }

    public function deleteProfilePicture(Request $request)
    {
        $token = session('access_token');
        if (!$token) return back()->withErrors(['message' => 'Unauthorized']);

        $response = Http::withToken($token)->delete($this->gatewayUrl);

        if ($response->successful()) {
            $result = $response->json();
            if (isset($result['data'])) {
                session(['admin' => $result['data']]);
                session(['user'  => $result['data']]);
            }
            return back()->with('success', 'Foto profil berhasil dihapus');
        }

        return back()->withErrors([
            'message' => $response->json()['message'] ?? 'Gagal menghapus foto profil.'
        ]);
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'password' => 'required|string|min:6|confirmed',
        ]);

        $token    = session('access_token');
        $response = Http::withToken($token)
            ->post('http://localhost:3000/api/user/change-password', [
                'password' => $request->password,
            ]);

        if ($request->header('X-Inertia')) {
            return back()->with('success', 'Password berhasil diperbarui');
        }

        return response()->json($response->json(), $response->status());
    }
}