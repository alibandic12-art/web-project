<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Doctor extends Model {
    protected $guarded = [];
    public $timestamps = false;
    protected $casts = ['treatments' => 'array', 'on_call' => 'boolean'];
    // Free appointment times between 08:00 and 16:00 (until 23:00 in demo mode).
    public function freeSlots(string $date): array {
        $taken = Visit::where('doctor_id', $this->id)->where('date', $date)
            ->where('status', '!=', 'cancelled')->pluck('time')->all();
        $free = [];
        for ($t = now()->parse("$date 08:00"); $t->format('H:i') < (env('DEMO_MODE') ? '23:00' : '16:00'); $t->addMinutes($this->minutes))
            if (($t->isFuture() || env('DEMO_MODE')) && !in_array($t->format('H:i'), $taken)) $free[] = $t->format('H:i');
        return $free;
    }
    public function hospital() { return $this->belongsTo(Hospital::class); }
}
