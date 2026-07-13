<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buffer_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('poi_type');
            $table->integer('radius_meter');
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->string('color')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('buffer_zones');
    }
};
