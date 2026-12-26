import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Hospital, LogOut } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api, values, run } from './api';
import Patient from './Patient';
import Staff from './Staff';
import Legal from './Legal';
import type { User } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(() => JSON.parse(localStorage.getItem('user') ?? 'null'));
  const save = (u: User) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u); };
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const f = () => { setHash(location.hash); scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const logout = () => { localStorage.clear(); setUser(null); };

  return <div className="flex min-h-screen flex-col">
    <header className="bg-teal-800 text-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 p-4">
        <h1 className="text-2xl font-bold"><a href="#" className="flex items-center gap-2"><Hospital />qonline</a></h1>
        {user && <div className="flex items-center gap-3">{user.name}
          <Button variant="secondary" onClick={logout}><LogOut />Log out</Button></div>}
      </div>
    </header>
    <main className="mx-auto w-full max-w-4xl flex-1 p-4">
      {hash === '#privacy' || hash === '#terms' ? <Legal page={hash.slice(1) as 'privacy' | 'terms'} /> : !user ? <Auth onDone={save} />
        : user.role === 'staff' ? <Staff /> : <Patient user={user} onUpdate={save} />}
    </main>
    <footer className="border-t bg-white py-4 text-center text-sm text-slate-600">
      <p>© {new Date().getFullYear()} qonline. All rights reserved.</p>
      <p>
        <a className="underline" href="#privacy">Privacy Policy</a>
        {' · '}
        <a className="underline" href="#terms">Terms of Use</a>
      </p>
      <p>Demo project with fictional hospitals, doctors and patients.</p>
    </footer>
  </div>;
}

function Auth({ onDone }: { onDone: (u: User) => void }) {
  const [isNew, setNew] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    const body = values(e);
    run(async () => {
      const res = await api<{ token: string; user: User }>(isNew ? 'register' : 'login', 'POST', body);
      localStorage.setItem('token', res.token);
      onDone(res.user);
    });
  };
  return (
    <div className="mx-auto mt-8 max-w-sm">
      <p className="mb-4 text-center text-lg">Book your turn online and arrive when it’s your time.</p>
      <form className="card grid gap-3 !p-6" onSubmit={submit}>
        <h2 className="!m-0">{isNew ? 'Create your account' : 'Log in'}</h2>
        {isNew && <>
          <Input name="name" placeholder="Full name" required />
          <Input name="phone" placeholder="Phone" required />
          <label className="grid">Date of birth <Input name="birth_date" type="date" required /></label>
        </>}
        <Input name="email" type="email" placeholder="Email" required />
        <Input name="password" type="password" placeholder="Password (8+ characters)" required />
        {isNew && <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consent" required className="mt-1 size-4" />
          <span>I have read and accept the{' '}
            <a className="text-teal-700 underline" href="#privacy" target="_blank" rel="noreferrer">Privacy Policy</a> and the{' '}
            <a className="text-teal-700 underline" href="#terms" target="_blank" rel="noreferrer">Terms of Use</a>.</span>
        </label>}
        <Button>{isNew ? 'Register' : 'Log in'}</Button>
        <Button type="button" variant="secondary" onClick={() => setNew(!isNew)}>
          {isNew ? 'I already have an account' : 'Create an account'}
        </Button>
      </form>
    </div>
  );
}
