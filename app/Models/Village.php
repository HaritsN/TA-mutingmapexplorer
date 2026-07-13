<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Village extends Model
{
    protected $fillable = [
        'nama_upt',
        'nama_kampung',
        'kecamatan',
        'tahun_penempatan',
        'jumlah_awal_kk',
        'geometry',
        'geojson',
    ];

    protected $casts = [
        'geojson' => 'array',
    ];
}
