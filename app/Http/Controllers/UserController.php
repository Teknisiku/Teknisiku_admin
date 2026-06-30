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

        // Ambil current user dari session
        $currentUser = $toArray(session('admin'));

        // Gunakan id_user sesuai field Scramble, fallback ke id
        $currentId = $currentUser['id_user'] ?? $currentUser['id'] ?? null;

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
            $aId = $toArray($a)['id_user'] ?? $toArray($a)['id'] ?? null;
            $bId = $toArray($b)['id_user'] ?? $toArray($b)['id'] ?? null;
            if ($aId == $currentId) return -1;
            if ($bId == $currentId) return 1;
            return 0;
        });

        // Tambahkan flag is_self & pastikan semua item array + FLATTEN DATA TEKNISI
        $finalUsers = array_map(function ($u) use ($currentId, $toArray) {
            $u    = $toArray($u);
            $uId  = $u['id_user'] ?? $u['id'] ?? null;
            $u['is_self'] = !empty($currentId) && ($uId == $currentId);

            // Jika dia teknisi, tarik info cabang & owner ke top-level (untuk kemudahan di React)
            if (!empty($u['teknisi']) && is_array($u['teknisi'])) {
                // Supabase JOIN menghasilkan array, ambil indeks 0
                $tech = $u['teknisi'][0] ?? null;
                if ($tech) {
                    $u['nama_cabang'] = $tech['cabang']['nama_cabang'] ?? null;

                    // Ambil nama owner dari relasi nested
                    $u['owner_nama']  = $tech['cabang']['owner']['nama'] ?? null;

                    // Fallback jika frontend butuh objek aslinya
                    $u['teknisi_data'] = $tech;
                }
            }

            // Jika dia owner, tarik info cabang yang dikelola
            if (!empty($u['managed_cabang']) && is_array($u['managed_cabang'])) {
                $approved_cabang = array_filter($u['managed_cabang'], function($c) {
                    return isset($c['status_approval']) && $c['status_approval'] === 'aktif';
                });

                $u['daftar_cabang'] = array_values(array_map(function($c) {
                    return $c['nama_cabang'] ?? null;
                }, $approved_cabang));

                // Fallback nama_cabang single jika hanya ada 1
                if (count($approved_cabang) === 1) {
                    // Pakai array_values karena array_filter bisa membuat key tidak berurutan
                    $u['nama_cabang'] = array_values($approved_cabang)[0]['nama_cabang'] ?? null;
                } else if (count($approved_cabang) === 0) {
                    $u['nama_cabang'] = null;
                }
            }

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
     * Halaman Detail Teknisi
     */
    public function detailTeknisi($userId)
    {
        $token   = session('access_token');
        $baseUrl = 'http://localhost:3000/api';

        try {
            $teknisiRes = Http::withToken($token)
                ->timeout(10)
                ->get("{$baseUrl}/teknisi/user/{$userId}");

            \Log::info('DEBUG detailTeknisi response', [
                'userId' => $userId,
                'status' => $teknisiRes->status(),
                'body'   => $teknisiRes->json(),
            ]);

            if ($teknisiRes->failed()) {
                return Inertia::render('penggunaDetailTeknisi', [
                    'user'    => session('admin'),
                    'teknisi' => [],
                    'error'   => 'Gagal memuat dokumen legalitas teknisi.',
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
                'error'   => 'Gateway Teknisi tidak merespon.',
            ]);
        }
    }

    /**
     * Halaman Detail Owner
     * ✅ FIX: Tidak lagi fetch ke Express karena tidak ada endpoint GET user by ID
     * Data owner dikirim dari frontend via query string ownerJson
     */
    public function detailOwner(Request $request, $ownerId)
    {
        // Ambil data owner dari query string yang dikirim frontend
        $ownerJson = $request->query('ownerJson');
        $owner     = [];

        if ($ownerJson) {
            $decoded = json_decode($ownerJson, true);
            $owner   = is_array($decoded) ? $decoded : [];
        }

        \Log::info('DEBUG detailOwner', [
            'ownerId' => $ownerId,
            'owner'   => $owner,
        ]);

        // Coba ambil daftar cabang owner (tidak masalah jika gagal)
        $token      = session('access_token');
        $baseUrl    = 'http://localhost:3000/api';
        $cabangList = [];

        try {
            $cabangRes = Http::withToken($token)
                ->timeout(5)
                ->get("{$baseUrl}/cabang/owner/{$ownerId}");

            if ($cabangRes->successful()) {
                $cabangRaw  = $cabangRes->json();
                $cabangList = $cabangRaw['data'] ?? (is_array($cabangRaw) ? $cabangRaw : []);
            }

            \Log::info('DEBUG detailOwner cabang', [
                'ownerId'     => $ownerId,
                'cabangCount' => count($cabangList),
            ]);

        } catch (\Exception $e) {
            \Log::warning('Endpoint cabang tidak tersedia', [
                'message' => $e->getMessage(),
            ]);
        }

        $filteredCabangList = array_filter(is_array($cabangList) ? $cabangList : [], function($c) {
            return isset($c['status_approval']) && $c['status_approval'] === 'aktif';
        });

        $owner['cabang_list'] = array_values($filteredCabangList);

        return Inertia::render('penggunaDetailOwner', [
            'user'  => session('admin'),
            'owner' => $owner,
            'error' => empty($owner) ? 'Data owner tidak ditemukan.' : null,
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
            session(['admin' => $userData['data'] ?? $userData]);
            session(['user'  => $userData['data'] ?? $userData]);
        }

        return response()->json($response->json(), $response->status());
    }

    public function updateProfile(Request $request)
    {
        $request->validate([
            'nama'           => 'required|string|max:255',
            'no_telp'        => 'nullable|string|max:20', 
            'gambar_profile' => 'nullable|file|image|mimes:jpeg,png,jpg|max:10240',
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) return response()->json(['message' => 'Unauthorized'], 401);

        $api     = Http::withToken($token)->asMultipart();
        $payload = [
            'nama'    => $request->nama,
            'no_telp' => $request->no_telp, 
        ];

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
