import { Button } from '@/components/ui/button';
import type { FormEvent } from 'react';
import { Input } from '@/components/ui/input';
import { api, values, run } from './api';
import type { User } from './types';

const fields: Record<string, [string, string | string[]]> = {
  sex: ['Sex', ['Female', 'Male']],
  blood_type: ['Blood type', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', '0+', '0-']],
  height: ['Height (cm)', 'number'], weight: ['Weight (kg)', 'number'],
  address: ['Address', 'text'], emergency_contact: ['Emergency contact', 'text'],
  allergies: ['Allergies', 'area'], conditions: ['Chronic conditions', 'area'], medications: ['Medications', 'area'],
};

export default function Health({ user, onSave }: { user: User; onSave: (u: User) => void }) {
  const save = (e: FormEvent<HTMLFormElement>) => {
    const { name, phone, birth_date, ...health } = values(e);
    run(async () => onSave(await api<User>('me', 'PUT', { name, phone, birth_date, health })));
  };
  return (
    <form className="card mt-3 grid gap-3 sm:grid-cols-2" onSubmit={save}>
      <h2 className="!mt-0 sm:col-span-2">My health details</h2>
      <p className="text-sm text-slate-600 sm:col-span-2">Staff at a hospital you book with can see these details for your visit. Only enter what you are comfortable sharing.</p>
      <label className="grid">Full name <Input name="name" defaultValue={user.name} required /></label>
      <label className="grid">Phone <Input name="phone" defaultValue={user.phone} required /></label>
      <label className="grid">Date of birth <Input name="birth_date" type="date" defaultValue={user.birth_date} required /></label>
      {Object.entries(fields).map(([key, [label, type]]) => {
        const props = { name: key, defaultValue: (user.health as Record<string, string | number> | null)?.[key] ?? '' };
        return <label key={key} className="grid">{label}
          {Array.isArray(type) ? <select {...props}><option value="">Choose</option>{type.map(o => <option key={o}>{o}</option>)}</select>
            : type === 'area' ? <textarea {...props} rows={2} /> : <Input {...props} type={type} step="any" />}
        </label>;
      })}
      <Button className="sm:col-span-2">Save details</Button>
    </form>
  );
}
