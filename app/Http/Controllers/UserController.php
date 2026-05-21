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

        // Coba ambil dari ['data'] dulu, fallback ke root array
        $raw      = $response->json();
        $allUsers = $raw['data'] ?? (is_array($raw) ? $raw : []);

        \Log::info('DEBUG raw response', [
            'keys'        => is_array($raw) ? array_keys($raw) : 'bukan array',
            'total_users' => count($allUsers),
            'sample'      => array_slice($allUsers, 0, 1),
        ]);

        // Helper: paksa konversi stdClass/object ke array rekursif
        $toArray = fn($val) => is_object($val)
            ? json_decode(json_encode($val), true)
            : (is_array($val) ? $val : []);

        // FIX: session('admin') = $data['user'] langsung dari AuthController
        $currentUser = $toArray(session('admin'));
        $currentId   = $currentUser['id'] ?? null;

        \Log::info('DEBUG currentUser', [
            'currentId'   => $currentId,
            'currentUser' => $currentUser,
        ]);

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

        \Log::info('UserController renderUserTabs RESULT', [
            'role'        => $role,
            'currentId'   => $currentId,
            'totalAll'    => count($allUsers),
            'totalFilter' => count($finalUsers),
            'sample'      => array_slice($finalUsers, 0, 1),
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

    /**
     * Halaman Detail Teknisi (dokumen profesional + relasi cabang & owner)
     */
    public function detailTeknisi($teknisiId)
    {
        $token   = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        try {
            $teknisiRes = Http::withToken($token)
                ->timeout(10)
                ->get("{$baseUrl}/user/{$teknisiId}");

            \Log::info('DEBUG detailTeknisi response', [
                'teknisiId' => $teknisiId,
                'status'    => $teknisiRes->status(),
                'body'      => $teknisiRes->json(),
            ]);

            if ($teknisiRes->failed()) {
                return Inertia::render('penggunaDetailTeknisi', [
                    'user'    => session('admin'),
                    'teknisi' => [],
                    'error'   => 'Gagal memuat data teknisi.',
                ]);
            }

            $raw     = $teknisiRes->json();
            $teknisi = $raw['data'] ?? (is_array($raw) ? $raw : []);

            return Inertia::render('penggunaDetailTeknisi', [
                'user'    => session('admin'),
                'teknisi' => $teknisi,
                'error'   => null,
            ]);

        } catch (\Exception $e) {
            \Log::error('UserController detailTeknisi Exception', [
                'message' => $e->getMessage(),
            ]);

            return Inertia::render('penggunaDetailTeknisi', [
                'user'    => session('admin'),
                'teknisi' => [],
                'error'   => 'Gateway tidak merespon.',
            ]);
        }
    }

    /**
     * Halaman Detail Owner (dokumen perizinan + relasi cabang & toko induk)
     */
    public function detailOwner($ownerId)
    {
        $token   = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        try {
            $ownerRes = Http::withToken($token)
                ->timeout(10)
                ->get("{$baseUrl}/user/{$ownerId}");

            \Log::info('DEBUG detailOwner response', [
                'ownerId' => $ownerId,
                'status'  => $ownerRes->status(),
                'body'    => $ownerRes->json(),
            ]);

            if ($ownerRes->failed()) {
                return Inertia::render('penggunaDetailOwner', [
                    'user'  => session('admin'),
                    'owner' => [],
                    'error' => 'Gagal memuat data owner.',
                ]);
            }

            $raw   = $ownerRes->json();
            $owner = $raw['data'] ?? (is_array($raw) ? $raw : []);

            return Inertia::render('penggunaDetailOwner', [
                'user'  => session('admin'),
                'owner' => $owner,
                'error' => null,
            ]);

        } catch (\Exception $e) {
            \Log::error('UserController detailOwner Exception', [
                'message' => $e->getMessage(),
            ]);

            return Inertia::render('penggunaDetailOwner', [
                'user'  => session('admin'),
                'owner' => [],
                'error' => 'Gateway tidak merespon.',
            ]);
        }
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
            session(['admin' => $userData['data'] ?? $userData]);
            session(['user'  => $userData['data'] ?? $userData]);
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

        if ($response->successful()) {
            $result   = $response->json();
            $userData = $result['data'] ?? $result;
            session(['admin' => $userData]);
            session(['user'  => $userData]);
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
            $result   = $response->json();
            $userData = $result['data'] ?? $result;
            session(['admin' => $userData]);
            session(['user'  => $userData]);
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