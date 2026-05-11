<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Toko extends Model
{
    protected $table = 'toko';
    protected $primaryKey = 'id_toko';
    public $incrementing = false; // Karena id_toko adalah UUID
    protected $keyType = 'string';

    protected $fillable = [
        'nama_toko',
        'logo_toko',
        'deskripsi',
        'surat_izin_usaha',
    ];

    // Matikan updated_at karena di screenshot hanya ada created_at
    const UPDATED_AT = null;
    const CREATED_AT = 'created_at';
}