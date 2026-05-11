<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Toko extends Model
{
    protected $table = 'toko';
    protected $primaryKey = 'id_toko';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = true;

    protected $fillable = [
        'id_toko',
        'nama_toko',
        'logo_toko',
        'deskripsi',
        'surat_izin_usaha'
    ];

    const UPDATED_AT = null; // Karena di tabel hanya ada created_at
}