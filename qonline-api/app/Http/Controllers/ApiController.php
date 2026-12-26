<?php
namespace App\Http\Controllers;
use App\Models\{Alert, Doctor, Hospital, User, Visit};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB, Hash};
use Illuminate\Support\Str;

class ApiController extends Controller {
    private function session(User $u) {
        return ['token' => $u->createToken('web')->plainTextToken, 'user' => $u->fresh()];
    }

    public function register(Request $r) {
        $data = $r->validate([
            'name' => 'required', 'email' => 'required|email|unique:users',
            'password' => 'required|min:8', 'phone' => 'required',
            'birth_date' => 'required|date|before:today',
            'consent' => 'accepted',
        ]);
        return $this->session(User::create(\Illuminate\Support\Arr::except($data, 'consent')));
    }

    public function login(Request $r) {
        $u = User::where('email', $r->email)->first();
        abort_unless($u && Hash::check((string) $r->password, $u->password), 422, 'Wrong email or password.');
        return $this->session($u);
    }

    public function updateMe(Request $r) {
        $r->user()->update($r->validate([
            'name' => 'required', 'phone' => 'required', 'birth_date' => 'required|date|before:today',
            'health' => 'nullable|array',
            'health.sex' => 'nullable|in:Female,Male',
            'health.blood_type' => 'nullable|in:A+,A-,B+,B-,AB+,AB-,0+,0-',
            'health.height' => 'nullable|numeric|between:30,250',
            'health.weight' => 'nullable|numeric|between:1,400',
            'health.address' => 'nullable|max:200',
            'health.emergency_contact' => 'nullable|max:200',
            'health.allergies' => 'nullable|max:1000',
            'health.conditions' => 'nullable|max:1000',
            'health.medications' => 'nullable|max:1000',
        ]));
        return $r->user();
    }

    public function hospitals(Request $r) {
        return Hospital::with('doctors')
            ->when($r->type, fn ($q, $v) => $q->where('type', $v))
            ->when($r->city, fn ($q, $v) => $q->where('city', $v))
            ->when($r->search, fn ($q, $v) => $q->where(fn ($w) => $w
                ->where('name', 'like', "%$v%")
                ->orWhereHas('doctors', fn ($d) => $d->where('name', 'like', "%$v%")
                    ->orWhere('specialization', 'like', "%$v%")
                    ->orWhere('treatments', 'like', "%$v%"))))
            ->orderBy('name')->get();
    }

    public function slots(Request $r, Doctor $doctor) {
        return $doctor->freeSlots($r->validate(['date' => 'required|date_format:Y-m-d'])['date']);
    }

    public function book(Request $r) {
        $data = $r->validate([
            'doctor_id' => 'required|exists:doctors,id', 'treatment' => 'required',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'time' => 'required|date_format:H:i',
        ]);
        abort_unless(in_array($data['treatment'], Doctor::find($data['doctor_id'])->treatments), 422, 'This doctor does not offer that treatment.');
        $taken = Visit::where(['user_id' => $r->user()->id, 'doctor_id' => $data['doctor_id'], 'date' => $data['date']])
            ->whereIn('status', ['waiting', 'arrived'])->exists();
        abort_if($taken, 422, 'You are already in this queue.');
        return DB::transaction(function () use ($r, $data) {
            $doctor = Doctor::lockForUpdate()->find($data['doctor_id']);
            abort_unless(in_array($data['time'], $doctor->freeSlots($data['date'])), 422, 'That time is no longer free.');
            return Visit::create($data + ['user_id' => $r->user()->id, 'patient_name' => $r->user()->name, 'token' => Str::uuid()]);
        });
    }

    private function withPosition($visits) {
        return $visits->each(fn ($v) => [$v->position, $v->expected] = [$v->position(), $v->expected()]);
    }

    public function mine(Request $r) {
        return [
            'visits' => $this->withPosition(Visit::with('doctor.hospital')->where('user_id', $r->user()->id)
                ->whereIn('status', ['waiting', 'arrived'])->where('date', '>=', today()->toDateString())
                ->orderBy('date')->orderBy('time')->get()),
            'history' => Visit::with('doctor.hospital')->where('user_id', $r->user()->id)
                ->where(fn ($q) => $q->whereIn('status', ['done', 'cancelled'])->orWhere('date', '<', today()->toDateString()))
                ->orderByDesc('date')->take(12)->get(),
            'alerts' => Alert::where('user_id', $r->user()->id)->whereDate('created_at', today())->latest('id')->get(),
        ];
    }

    public function cancel(Request $r, Visit $visit) {
        abort_unless($visit->user_id === $r->user()->id && $visit->status === 'waiting', 403);
        $visit->update(['status' => 'cancelled']);
        return $visit;
    }

    // Staff may only act on their own hospital.
    private function staff(Request $r, ?Doctor $d = null): int {
        $u = $r->user();
        abort_unless($u->role === 'staff' && (!$d || $d->hospital_id == $u->hospital_id), 403, 'Not allowed for your hospital.');
        return $u->hospital_id;
    }

    public function queue(Request $r) {
        $id = $this->staff($r);
        $date = $r->validate(['date' => 'nullable|date_format:Y-m-d'])['date'] ?? null;
        $visits = Visit::with(['doctor', 'user:id,name,phone,birth_date,health'])->whereRelation('doctor', 'hospital_id', $id)
            ->when($date, fn ($q) => $q->where('date', $date), fn ($q) => $q->where('date', '>=', today()->toDateString()))
            ->whereIn('status', ['waiting', 'arrived'])
            ->orderBy('date')->orderBy('doctor_id')->orderByDesc('emergency')->orderBy('time')->get();
        return ['visits' => $this->withPosition($visits),
                'doctors' => Doctor::where('hospital_id', $id)->where('on_call', true)->get()];
    }

    public function checkIn(Request $r) {
        $v = Visit::where('token', $r->token)->first();
        abort_unless($v, 404, 'Unknown QR code.');
        $this->staff($r, $v->doctor);
        abort_unless($v->date === today()->toDateString() && $v->status === 'waiting', 422,
            "Cannot confirm: reservation is {$v->status}, dated {$v->date}.");
        $v->update(['status' => 'arrived']);
        return $v;
    }

    public function done(Request $r, Visit $visit) {
        $this->staff($r, $visit->doctor);
        $visit->update(['status' => 'done']);
        return $visit;
    }

    public function emergency(Request $r) {
        $data = $r->validate(['doctor_id' => 'required|exists:doctors,id', 'patient_name' => 'required', 'email' => 'nullable|email']);
        $doctor = Doctor::find($data['doctor_id']);
        $this->staff($r, $doctor);
        abort_unless($doctor->on_call, 422, 'This doctor is not on emergency call.');
        $date = today()->toDateString();

        return DB::transaction(function () use ($data, $doctor, $date) {
            $visit = Visit::create([
                'doctor_id' => $doctor->id, 'date' => $date, 'emergency' => true,
                'patient_name' => $data['patient_name'], 'treatment' => 'Emergency', 'token' => Str::uuid(),
                'user_id' => User::where('email', $data['email'] ?? null)->value('id'),
                'status' => 'arrived', 'time' => now()->format('H:i'),
            ]);
            // Everyone without an emergency is now behind this patient: tell them.
            Visit::where('doctor_id', $doctor->id)->where('date', $date)->where('emergency', false)
                ->whereIn('status', ['waiting', 'arrived'])->whereNotNull('user_id')->get()
                ->each(fn ($v) => Alert::create(['user_id' => $v->user_id, 'message' =>
                    "Delay: {$doctor->name} has an emergency. Your new expected time is {$v->expected()} and you are number {$v->position()} in line."]));
            return $visit;
        });
    }
}
