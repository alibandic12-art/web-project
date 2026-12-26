import { Button } from '@/components/ui/button';
import { LayoutDashboard, CalendarPlus, HeartPulse, Bell } from 'lucide-react';
import { useState } from 'react';
import { useLive } from './api';
import Dashboard from './Dashboard';
import Book from './Book';
import Health from './Health';
import type { Mine, User } from './types';

const tabs = ['My dashboard', 'Book a visit', 'My health'];
const tabIcons = [LayoutDashboard, CalendarPlus, HeartPulse];

export default function Patient({ user, onUpdate }: { user: User; onUpdate: (u: User) => void }) {
  const [tab, setTab] = useState(user.health ? tabs[0] : tabs[2]);
  const [mine, reload] = useLive<Mine>('mine');

  return <>
    <nav className="my-4 flex flex-wrap gap-2">
      {tabs.map((t, i) => {
        const Icon = tabIcons[i];
        return <Button key={t} onClick={() => setTab(t)} variant={t === tab ? 'default' : 'outline'}><Icon />{t}</Button>;
      })}
    </nav>
    {mine?.alerts.map(a => <p key={a.id} role="alert" className="my-2 border-l-4 border-red-700 bg-red-50 p-3"><Bell className="mr-2 inline size-4" />{a.message}</p>)}
    {tab === tabs[0] && <Dashboard user={user} mine={mine} reload={reload} />}
    {tab === tabs[1] && <Book onBooked={() => { reload(); setTab(tabs[0]); }} />}
    {tab === tabs[2] && <Health user={user} onSave={u => { onUpdate(u); setTab(tabs[0]); }} />}
  </>;
}
