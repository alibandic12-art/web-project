import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { QrCode, Check, Siren } from 'lucide-react';
import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { api, useLive, values, run } from './api';
import type { Health, Queue, Visit } from './types';

function Info({ u }: { u: NonNullable<Visit['user']> }) {
  const h: Health = u.health || {};
  const age = Math.floor((Date.now() - new Date(u.birth_date).getTime()) / 31557600000);
  const rows: [string, string | number | undefined][] = [['Age', age], ['Sex', h.sex], ['Blood type', h.blood_type],
    ['Height', h.height && h.height + ' cm'], ['Weight', h.weight && h.weight + ' kg'],
    ['Allergies', h.allergies], ['Conditions', h.conditions], ['Medications', h.medications],
    ['Emergency contact', h.emergency_contact], ['Phone', u.phone]];
  return (
    <details className="mt-1 text-sm">
      <summary className="cursor-pointer text-teal-700">Health info</summary>
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3">
        {rows.map(([k, val]) => <Fragment key={k}>
          <dt className="text-slate-500">{k}</dt><dd className="whitespace-pre-line">{val || '-'}</dd>
        </Fragment>)}
      </dl>
    </details>
  );
}

function Scanner({ onScan }: { onScan: (t: string) => void }) {
  const last = useRef('');
  useEffect(() => {
    const s = new Html5QrcodeScanner('reader', { fps: 5, qrbox: 220 }, false);
    s.render(text => { if (text !== last.current) { last.current = text; onScan(text); } }, () => {});
    return () => { s.clear().catch(() => {}); };
  }, []);
  return <div id="reader" />;
}

const day = (offset: number) => new Date(Date.now() + offset * 86400000).toLocaleDateString('en-CA');

export default function Staff() {
  const [date, setDate] = useState(day(0)); // '' means all upcoming days
  const [data, reload] = useLive<Queue>('staff/queue?date=' + date);
  const [camera, setCamera] = useState(false);

  const checkIn = (token: string) => run(async () => {
    const v = await api<Visit>('staff/check-in', 'POST', { token });
    alert('Confirmed: ' + v.patient_name); reload();
  });
  const emergency = (e: FormEvent<HTMLFormElement>) => {
    const form = e.currentTarget, body = values(e);
    run(async () => { await api('staff/emergency', 'POST', body); form.reset(); reload(); });
  };

  const visits = data?.visits ?? [];
  const queues: Record<string, Visit[]> = {};
  visits.forEach(v => (queues[`${v.doctor.name}, ${v.date}`] ??= []).push(v));
  const stats = [['In queue', visits.length],
    ['Arrived', visits.filter(v => v.status === 'arrived').length],
    ['Emergencies', visits.filter(v => v.emergency).length]];

  return <>
    <div className="flex flex-wrap items-center gap-2">
      {[['Today', day(0)], ['Tomorrow', day(1)], ['All upcoming', '']].map(([label, d]) =>
        <Button key={label} variant={date === d ? 'default' : 'secondary'} onClick={() => setDate(d)}>{label}</Button>)}
      <Input type="date" aria-label="Pick a date" min={day(0)} value={date} onChange={e => setDate(e.target.value)} />
    </div>
    <div className="mt-3 grid grid-cols-3 gap-3">
      {stats.map(([label, n]) => <Card key={label} className="block p-4  text-center">
        <p className="text-3xl font-bold text-teal-700">{n}</p><p className="text-sm">{label}</p></Card>)}
    </div>

    <h2>Confirm arrival</h2>
    <Card className="block p-4 ">
      <form className="flex flex-wrap gap-2" onSubmit={e => checkIn(values(e).token)}>
        <Button type="button" onClick={() => setCamera(!camera)}><QrCode />{camera ? 'Close camera' : 'Scan QR code'}</Button>
        <Input className="flex-1 basis-48" name="token" placeholder="Or type the code" required />
        <Button variant="secondary">Confirm</Button>
      </form>
      {camera && <Scanner onScan={checkIn} />}
    </Card>

    <h2>Queues</h2>
    {!visits.length && <p>No one is booked for this choice.</p>}
    {Object.entries(queues).map(([title, list]) => <section key={title} className="card mb-3">
      <h3 className="font-bold">{title}</h3>
      {list.map(v => <div key={v.id} className={'mt-2 flex flex-wrap items-center gap-3 rounded-lg p-3 ' + (v.emergency ? 'bg-red-50' : 'bg-slate-50')}>
        <b className="text-2xl text-teal-700">{v.position}</b>
        <div className="flex-1 basis-40">
          <p className="font-bold">{v.patient_name}</p>
          <p className="text-sm text-slate-600">{v.expected}, {v.treatment}, {v.status}</p>
          {v.user && <Info u={v.user} />}
        </div>
        {v.date === day(0) && <Button variant="secondary" onClick={() => run(async () => {
          await api(`staff/visits/${v.id}/done`, 'POST'); reload(); })}><Check />Mark done</Button>}
      </div>)}
    </section>)}

    <h2 className="flex items-center gap-2 !text-red-700"><Siren />Add emergency patient for today</h2>
    <form className="card grid gap-3 !border-red-300" onSubmit={emergency}>
      <select name="doctor_id" required>
        {data?.doctors.map(d => <option key={d.id} value={d.id}>{d.name}, {d.specialization}</option>)}</select>
      <Input name="patient_name" placeholder="Patient name" required />
      <Input name="email" type="email" placeholder="Patient email (if registered)" />
      <Button variant="destructive">Put first in queue</Button>
    </form>
  </>;
}
