<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('isochrones', function (Blueprint $table) {
            $table->id();
            $table->string('poi_type'); // e.g., posyandu, puskesmas, school
            $table->integer('time_minutes'); // e.g., 12, 30, 60
            $table->string('transportation_type')->default('cycling'); // cycling, walking, driving
            $table->longText('geojson_geometry'); // Store the GeoJSON polygon
            $table->string('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->timestamps();
            $table->index(['poi_type', 'time_minutes', 'transportation_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('isochrones');
    }
};
