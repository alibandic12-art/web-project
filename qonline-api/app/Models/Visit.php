<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Visit extends Model {
    protected $guarded = [];
    protected $casts = ['emergency' => 'boolean'];
    public function user() { return $this->belongsTo(User::class); }
    public function doctor() { return $this->belongsTo(Doctor::class); }

    // Queue order: emergencies first, then then appointment time.
    public function position(): int {
        $q = self::where('doctor_id', $this->doctor_id)->where('date', $this->date)
            ->whereIn('status', ['waiting', 'arrived']);
        if ($this->emergency) $q->where('emergency', true)->where('id', '<', $this->id);
        else $q->where(fn ($w) => $w->where('emergency', true)->orWhere('time', '<', $this->time));
        return $q->count() + 1;
    }

    // Appointment time, pushed back by each emergency that day.
    public function expected(): string {
        if ($this->emergency) return $this->time;
        $n = self::where('doctor_id', $this->doctor_id)->where('date', $this->date)
            ->where('emergency', true)->count();
        return now()->parse($this->time)->addMinutes($n * $this->doctor->minutes)->format('H:i');
    }
}
