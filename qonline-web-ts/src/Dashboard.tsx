import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api, run } from './api';
import type { Health, Mine, User } from './types';

const Stat = ({ label, value }: { label: string; value?: string | number | null }) => (
  <Card className="block p-4 ">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="text-xl font-bold break-words whitespace-pre-line">{value || 'Not entered'}</p>
  </Card>
);

export default function Dashboard({ user, mine, reload }: { user: User; mine: Mine | null; reload: () => void }) {
  const h: Health = user.health || {};
  const age = Math.floor((Date.now() - new Date(user.birth_date).getTime()) / 31557600000);
  const bmi = h.height && h.weight ? (Number(h.weight) / (Number(h.height) / 100) ** 2).toFixed(1) : null;

  return <>
    <h2>{user.name}</h2>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <Stat label="Age" value={age} /><Stat label="Sex" value={h.sex} />
      <Stat label="Blood type" value={h.blood_type} /><Stat label="Height" value={h.height && h.height + ' cm'} />
      <Stat label="Weight" value={h.weight && h.weight + ' kg'} /><Stat label="BMI" value={bmi} />
    </div>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <Stat label="Allergies" value={h.allergies} /><Stat label="Conditions" value={h.conditions} />
      <Stat label="Medications" value={h.medications} /><Stat label="Emergency contact" value={h.emergency_contact} />
      <Stat label="Phone" value={user.phone} /><Stat label="Address" value={h.address} />
    </div>

    <h2>Upcoming visits</h2>
    {!mine?.visits.length && <p>No visits booked. Use “Book a visit” to pick a time.</p>}
    {mine?.visits.map(v => <article key={v.id} className="my-3 flex flex-wrap items-center gap-4 rounded-xl border-2 border-dashed border-teal-600 bg-white p-5 shadow-sm">
      <strong className="text-6xl text-teal-700">{v.position}</strong>
      <div className="flex-1 basis-52">
        <h3 className="font-bold">{v.doctor.name}, {v.treatment}</h3>
        <p><MapPin className="mr-1 inline size-4" />{v.doctor.hospital.name}<br />{v.date} at {v.time}
          {v.expected !== v.time && <b className="text-red-700"> (now expected {v.expected})</b>}</p>
        <p className="break-all text-xs text-slate-500">Code: {v.token}</p>
        {v.status === 'arrived' ? <Badge><Check />Arrival confirmed</Badge> :
          <Button variant="link" className="px-0"
            onClick={() => run(async () => { await api('visits/' + v.id, 'DELETE'); reload(); })}>Cancel visit</Button>}
      </div>
      <QRCodeSVG value={v.token} size={112} marginSize={2} />
    </article>)}

    <h2>Past visits</h2>
    {!mine?.history.length && <p>No past visits yet.</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      {mine?.history.map(v => <Stat key={v.id} label={`${v.date}, ${v.status}`} value={`${v.treatment}\n${v.doctor.name}`} />)}
    </div>
  </>;
}
