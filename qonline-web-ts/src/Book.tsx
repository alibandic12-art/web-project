import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Stethoscope } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { api, useLive, values, run } from './api';
import type { Doctor, Hospital } from './types';

const today = () => new Date().toLocaleDateString('en-CA');

function Times({ doctor, onBooked }: { doctor: Doctor; onBooked: () => void }) {
  const [date, setDate] = useState(today());
  const [slots, reload] = useLive<string[]>(`doctors/${doctor.id}/slots?date=${date}`);
  const book = (e: FormEvent<HTMLFormElement>) => {
    const body = { ...values(e), date, doctor_id: doctor.id };
    run(async () => {
      try { await api('visits', 'POST', body); onBooked(); } finally { reload(); }
    });
  };
  return (
    <form className="mt-2 flex flex-wrap gap-2" onSubmit={book}>
      <select name="treatment">{doctor.treatments.map(t => <option key={t}>{t}</option>)}</select>
      <Input type="date" value={date} min={today()} onChange={e => setDate(e.target.value)} required />
      <select name="time" required>{slots?.map(t => <option key={t}>{t}</option>)}</select>
      <Button disabled={!slots?.length}>Book this time</Button>
      {slots?.length === 0 && <p>No free times that day. Pick another date.</p>}
    </form>
  );
}

export default function Book({ onBooked }: { onBooked: () => void }) {
  const [f, setF] = useState({ search: '', city: '', type: '' });
  const [all] = useLive<Hospital[]>('hospitals');
  const [list] = useLive<Hospital[]>('hospitals?' + new URLSearchParams(f));
  const [open, setOpen] = useState<number | null>(null);
  const [doc, setDoc] = useState<number | null>(null);
  const set = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [e.target.name]: e.target.value });

  return <>
    <h2 className="flex items-center gap-2"><Search className="size-5" />Find a health institution</h2>
    <div className="flex flex-wrap gap-2">
      <Input className="flex-1 basis-56" name="search" placeholder="Hospital, doctor, specialty or treatment" onChange={set} />
      <select name="city" onChange={set}><option value="">All areas</option>
        {[...new Set(all?.map(h => h.city) ?? [])].map(c => <option key={c}>{c}</option>)}</select>
      <select name="type" onChange={set}><option value="">Public and private</option>
        <option value="public">Public</option><option value="private">Private</option></select>
    </div>
    {list?.length === 0 && <p>Nothing matches. Try a different search.</p>}
    {list?.map(h => <Card key={h.id} className="block p-4 my-3 ">
      <h3 className="font-bold">{h.name}</h3>
      <p className="mb-3 text-slate-600">
        <Badge className="mr-2" variant={h.type === 'public' ? 'secondary' : 'outline'}>{h.type}</Badge>
        {h.city}, {h.address}, {h.phone}</p>
      <Button onClick={() => setOpen(open === h.id ? null : h.id)}>{open === h.id ? 'Hide doctors' : 'Show doctors'}</Button>
      {open === h.id && h.doctors.map(d => <div key={d.id} className="mt-3 border-t border-slate-200 pt-3">
        <p><Stethoscope className="mr-1 inline size-4" /><b>{d.name}</b>, {d.specialization}{d.on_call && ' (emergency call)'}</p>
        {doc === d.id ? <Times doctor={d} onBooked={onBooked} />
          : <Button onClick={() => setDoc(d.id)}>Choose a time</Button>}
      </div>)}
    </Card>)}
  </>;
}
