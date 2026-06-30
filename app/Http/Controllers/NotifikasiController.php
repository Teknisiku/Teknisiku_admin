<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class NotifikasiController extends Controller
{
    // Base URL Gateway Express
    protected $expressUrl = 'http://localhost:3000/api/notifikasi';

    /**
     * 1. CREATE: Mengirim notifikasi baru lewat API Gateway Express
     */
    public function kirimNotifikasi(Request $request)
    {
        $request->validate([
            'id_user'     => 'required|string', 
            'title'       => 'required|string', 
            'body'        => 'required|string', 
            'type'        => 'required|string', 
            'relation_id' => 'nullable|string', 
        ]);

        $token = session('access_token') ?? $request->bearerToken();
        if (!$token) {
            return response()->json(['message' => 'Sesi admin habis atau token tidak ditemukan.'], 401);
        }

        // Tembak endpoint POST /kirim di Express
        $response = Http::withToken($token)->post("{$this->expressUrl}/kirim", [
            'id_user'     => $request->id_user,
            'title'       => $request->title,
            'body'        => $request->body,
            'type'        => $request->type,
            'relation_id' => $request->relation_id,
        ]);

        if ($response->successful()) {
            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'Notifikasi sukses diteruskan ke pengguna!',
                    'detail'  => $response->json()
                ], 200);
            }
            return back()->with('status', 'Notifikasi berhasil dikirim!');
        }

        return response()->json([
            'message' => 'Express Gateway menolak pengiriman notifikasi',
            'detail'  => $response->json()
        ], $response->status());
    }

    /**
     * 2. READ: Mengambil semua riwayat notifikasi milik user tertentu
     */
    public function getNotifikasiByUser(Request $request, $id_user)
    {
        $token = session('access_token') ?? $request->bearerToken();
        
        // Tembak endpoint GET /user/:id_user di Express
        $response = Http::withToken($token)->get("{$this->expressUrl}/user/{$id_user}");

        if ($response->successful()) {
            return response()->json($response->json(), 200);
        }

        return response()->json([
            'message' => 'Gagal mengambil data dari Express Gateway',
            'detail'  => $response->json()
        ], $response->status());
    }

    /**
     * 3. UPDATE: Menandai notifikasi telah dibaca dari sisi Laravel (Optional)
     */
    public function tandaiTerbaca(Request $request, $id)
    {
        $token = session('access_token') ?? $request->bearerToken();

        // Tembak endpoint PUT /baca/:id di Express
        $response = Http::withToken($token)->put("{$this->expressUrl}/baca/{$id}");

        if ($response->successful()) {
            return response()->json($response->json(), 200);
        }

        return response()->json([
            'message' => 'Gagal memperbarui status di Express Gateway',
            'detail'  => $response->json()
        ], $response->status());
    }

    /**
     * 4. DELETE: Menghapus notifikasi via panel admin Laravel
     */
    public function hapusNotifikasi(Request $request, $id)
    {
        $token = session('access_token') ?? $request->bearerToken();

        // Tembak endpoint DELETE /hapus/:id di Express
        $response = Http::withToken($token)->delete("{$this->expressUrl}/hapus/{$id}");

        if ($response->successful()) {
            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'Notifikasi berhasil dihapus!',
                    'detail'  => $response->json()
                ], 200);
            }
            return back()->with('status', 'Notifikasi berhasil dihapus!');
        }

        return response()->json([
            'message' => 'Gagal menghapus data di Express Gateway',
            'detail'  => $response->json()
        ], $response->status());
    }
}