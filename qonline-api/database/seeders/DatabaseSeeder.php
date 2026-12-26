<?php
namespace Database\Seeders;
use App\Models\{Hospital, User, Visit};
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder {
    private function user(array $data): User {
        $u = (new User)->forceFill($data + ['password' => 'password']);
        $u->save();
        return $u;
    }

    public function run(): void {
        if (Hospital::exists()) {
            return;
        }

        // All institutions and people are made up.
        $places = [
            ['Baščaršija Health Centre', 'Stari Grad', 'public'], ['Vijećnica Polyclinic', 'Stari Grad', 'private'],
            ['Koševo Demo Hospital', 'Centar', 'public'], ['Marindvor Medical', 'Centar', 'private'],
            ['Grbavica Health Centre', 'Novo Sarajevo', 'public'], ['Hrasno Clinic', 'Novo Sarajevo', 'private'],
            ['Alipašino Health Centre', 'Novi Grad', 'public'], ['Dobrinja Family Clinic', 'Novi Grad', 'private'],
            ['Ilidža Demo Hospital', 'Ilidža', 'public'], ['Vrelo Wellness Clinic', 'Ilidža', 'private'],
            ['Vogošća Health Centre', 'Vogošća', 'public'], ['Hadžići Care Point', 'Hadžići', 'public'],
        ];
        $specialties = [
            'Cardiology' => ['Checkup', 'ECG'], 'Orthopedics' => ['Checkup', 'X-ray review'],
            'Dermatology' => ['Skin exam', 'Mole removal'], 'Neurology' => ['Consultation', 'EEG'],
            'Pediatrics' => ['Child checkup', 'Vaccination'], 'Family medicine' => ['Checkup', 'Referral'],
            'Ophthalmology' => ['Eye exam', 'Pressure test'], 'ENT' => ['Hearing test', 'Consultation'],
        ];
        $first = ['Amina', 'Tarik', 'Lejla', 'Emir', 'Selma', 'Haris', 'Ivana', 'Marko', 'Jelena', 'Adnan', 'Nejra', 'Dino'];
        $last = ['Hodžić', 'Kovač', 'Begić', 'Marić', 'Delić', 'Petrović', 'Softić', 'Jurić', 'Zukić', 'Babić', 'Čengić'];
        $name = fn ($i) => $first[$i % 12].' '.$last[$i % 11];
        $doctors = [];
        $n = 0;
        foreach ($places as $i => [$place, $area, $type]) {
            $h = Hospital::create(['name' => $place, 'city' => $area, 'type' => $type,
                'address' => 'Demo Street '.($i + 1).', Sarajevo', 'phone' => '000 100 '.$i]);
            for ($d = 0; $d < 4; $d++, $n++) {
                $spec = array_keys($specialties)[($i + $d * 3) % 8];
                $doctors[] = $h->doctors()->create(['name' => 'Dr. '.$name($n + 3), 'specialization' => $spec,
                    'treatments' => $specialties[$spec], 'on_call' => $d === 0, 'minutes' => [15, 20, 30][$n % 3]]);
            }
            $this->user(['name' => "$place staff", 'email' => 'staff'.($i + 1).'@qonline.test', 'role' => 'staff', 'hospital_id' => $h->id]);
        }
        for ($p = 0; $p < 30; $p++) {
            $u = $this->user(['name' => $name($p), 'email' => 'patient'.($p + 1).'@qonline.test',
                'phone' => '000 200 '.$p, 'birth_date' => (1950 + $p * 2).'-05-10',
                'health' => ['sex' => $p % 2 ? 'Male' : 'Female', 'blood_type' => ['A+', '0+', 'B+', 'AB-'][$p % 4],
                    'height' => 160 + $p % 25, 'weight' => 55 + $p % 35, 'address' => 'Sarajevo']]);
            $doc = $doctors[($p % 12) * 4];
            $date = today()->addDays(intdiv($p, 12))->toDateString();
            Visit::create(['user_id' => $u->id, 'patient_name' => $u->name, 'doctor_id' => $doc->id, 'date' => $date,
                'time' => sprintf('%02d:00', 9 + intdiv($p, 12)), 'treatment' => $doc->treatments[0], 'token' => Str::uuid()]);
        }
    }
}
