<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('hospitals', function (Blueprint $t) {
            $t->id();
            $t->string('name'); $t->string('city'); $t->string('address');
            $t->string('type'); $t->string('phone');
        });
        Schema::table('users', function (Blueprint $t) {
            $t->string('phone')->nullable();
            $t->date('birth_date')->nullable();
            $t->text('health')->nullable();
            $t->string('role')->default('patient');
            $t->foreignId('hospital_id')->nullable();
        });
        Schema::create('doctors', function (Blueprint $t) {
            $t->id();
            $t->foreignId('hospital_id')->constrained();
            $t->string('name'); $t->string('specialization');
            $t->json('treatments');
            $t->boolean('on_call')->default(false);
            $t->integer('minutes')->default(20);
        });
        Schema::create('visits', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable()->constrained();
            $t->foreignId('doctor_id')->constrained();
            $t->string('patient_name'); $t->string('treatment'); $t->date('date'); $t->string('time', 5);
            $t->string('status')->default('waiting'); // waiting, arrived, done, cancelled
            $t->boolean('emergency')->default(false);
            $t->uuid('token')->unique();
            $t->timestamps();
        });
        Schema::create('alerts', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained();
            $t->string('message');
            $t->timestamps();
        });
    }
};
