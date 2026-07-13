<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Buffer extends Model
{
    protected $table = 'buffer_zones';

    protected $fillable = [
        'name',
        'poi_type',
        'radius_meter',
        'description',
        'is_active',
        'color',
        'user_id',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
