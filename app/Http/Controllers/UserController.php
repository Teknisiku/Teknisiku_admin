<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class UserController extends Controller
{
    public function index()
    {
        // Panggil API dari Express Gateway
        $response = Http::get('http://localhost:3000/api/admin/profiles');

        $users = $response->json();

        // Kirim data ke view 'admin.users'
        return view('admin.users', compact('users'));
    }
}
