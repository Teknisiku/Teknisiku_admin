<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\Response;

class SyncUserSession
{
    public function handle(Request $request, Closure $next): Response
    {
        // Hanya jalankan jika user memiliki token di session (sedang login)
        if (session()->has('access_token')) {
            try {
                $response = Http::withToken(session('access_token'))
                    ->timeout(5)
                    ->get('http://localhost:3000/api/user/profile');

                if ($response->successful()) {
                    session(['user' => (object) $response->json()]);
                }
            } catch (\Exception $e) {
                // Jika API mati, biarkan session lama tetap ada agar tidak error
            }
        }

        return $next($request);
    }
}
