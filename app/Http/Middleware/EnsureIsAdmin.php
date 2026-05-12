<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureIsAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next)
    {
        $user = session('admin');

        // Jika tidak login ATAU rolenya bukan admin
        if (!$user || $user['role'] !== 'admin') {
            // Hapus session agar tidak nyangkut
            session()->forget(['admin', 'access_token', 'is_logged_in']);

            return redirect('/login')->withErrors([
                'email' => 'Halaman ini hanya untuk Administrator.'
            ]);
        }

        return $next($request);
    }   
}
