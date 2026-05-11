<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlatformKategori extends Model
{
    // Nama tabel di Supabase
    protected $table = 'platform_kategori';

    // Primary key menggunakan id_platform (UUID)
    protected $primaryKey = 'id_platform';

    // Karena menggunakan UUID, maka incrementing harus false
    public $incrementing = false;

    // Tipe data primary key adalah string (UUID)
    protected $keyType = 'string';

    // Aktifkan timestamps karena di skema kamu ada kolom created_at
    public $timestamps = true;

    // Kolom yang boleh diisi secara mass-assignment
    protected $fillable = [
        'id_platform',
        'nama_platform'
    ];

    /**
     * Jika di Supabase nama kolomnya created_at tapi tidak ada updated_at, 
     * kamu bisa menonaktifkan updated_at secara spesifik agar tidak error:
     */
    const UPDATED_AT = null; 
}