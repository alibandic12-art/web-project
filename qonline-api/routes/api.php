<?php
use App\Http\Controllers\ApiController as Api;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:10,1')->group(function () {
    Route::post('register', [Api::class, 'register']);
    Route::post('login', [Api::class, 'login']);
});
Route::get('hospitals', [Api::class, 'hospitals']);

Route::get('doctors/{doctor}/slots', [Api::class, 'slots']);

Route::middleware('auth:sanctum')->group(function () {
    Route::put('me', [Api::class, 'updateMe']);
    Route::get('mine', [Api::class, 'mine']);
    Route::post('visits', [Api::class, 'book']);
    Route::delete('visits/{visit}', [Api::class, 'cancel']);
    Route::get('staff/queue', [Api::class, 'queue']);
    Route::post('staff/check-in', [Api::class, 'checkIn']);
    Route::post('staff/visits/{visit}/done', [Api::class, 'done']);
    Route::post('staff/emergency', [Api::class, 'emergency']);
});
