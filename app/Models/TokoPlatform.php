<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TokoPlatform extends Model
{
    protected $table = 'toko_platform'; //
    protected $primaryKey = 'id_toko_platform'; //
    public $incrementing = false; // Karena UUID
    protected $keyType = 'string';
    public $timestamps = true;

    protected $fillable = [
        'id_toko_platform',
        'id_toko',
        'id_platform'
    ];

    const UPDATED_AT = null; // Di skema cuma ada created_at
}
