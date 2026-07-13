<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('villages', function (Blueprint $table) {
            $table->id();
            $table->string('nama_upt', 50);
            $table->string('nama_kampung', 255);
            $table->string('kecamatan', 100);
            $table->smallInteger('tahun_penempatan');
            $table->integer('jumlah_awal_kk');
            $table->timestamps();
            $table->index('kecamatan');
            $table->index('nama_kampung');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('villages');
    }
};
