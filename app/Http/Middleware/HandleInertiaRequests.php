<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            'auth' => [
                // Pastikan key 'admin' sesuai dengan yang kamu simpan di AuthController
                'user' => $request->session()->get('admin'),
                'token' => $request->session()->get('access_token'), // Tambahkan token di sini
            ],
            // Tambahkan baris ini agar Sidebar.jsx bisa membaca data user di props.user
            'user' => $request->session()->get('user'),
            'error' => $request->session()->get('error'),
            'success' => $request->session()->get('success'),
        ]);
    }
}
