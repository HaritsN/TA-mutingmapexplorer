<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Poi extends Model
{
    protected $fillable = [
        'name',
        'type',
        'kampung',
        'latitude',
        'longitude',
        'description',
        'address',
        'contact',
        'status',
        'user_id',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

