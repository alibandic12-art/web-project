export type Health = {
  sex?: string; blood_type?: string; height?: number | string; weight?: number | string;
  address?: string; emergency_contact?: string; allergies?: string; conditions?: string; medications?: string;
};
export type User = {
  id: number; name: string; email: string; phone: string; birth_date: string;
  role: 'patient' | 'staff'; health: Health | null;
};
export type Doctor = {
  id: number; hospital_id: number; name: string; specialization: string;
  treatments: string[]; on_call: boolean; minutes: number;
};
export type Hospital = {
  id: number; name: string; city: string; address: string; type: 'public' | 'private'; phone: string; doctors: Doctor[];
};
export type Visit = {
  id: number; doctor_id: number; patient_name: string; treatment: string; date: string; time: string;
  status: 'waiting' | 'arrived' | 'done' | 'cancelled'; emergency: boolean; token: string;
  position: number; expected: string;
  doctor: Doctor & { hospital: Omit<Hospital, 'doctors'> };
  user?: Pick<User, 'name' | 'phone' | 'birth_date' | 'health'> | null;
};
export type Alert = { id: number; message: string };
export type Mine = { visits: Visit[]; alerts: Alert[]; history: Visit[] };
export type Queue = { visits: Visit[]; doctors: Doctor[] };
