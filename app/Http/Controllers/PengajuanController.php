<?php

namespace App\Http\Controllers;

use App\Models\Cabang;
use Inertia\Inertia;

class PengajuanController extends Controller
{
    public function ajuan()
    {
        $cabang = Cabang::where('status_approval', 'pending')->get();

        return Inertia::render('pengajuan', [
            'cabangFromBackend' => $cabang,
            'activeTab' => 'ajuan',
        ]);
    }
}