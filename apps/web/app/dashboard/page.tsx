'use client';
import useSWR from 'swr';
import axios from 'axios';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const fetcher = (url: string) =>
  axios.get(url, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).then(r => r.data);

export default function Dashboard() {
  const { data: status } = useSWR('/api/instance/status', fetcher);
  const { data: campaigns } = useSWR('/api/campaigns', fetcher);
  const [usage, setUsage] = useState({ sent: 0, remaining: 0 });

  useEffect(() => {
    axios.get('/api/me', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).then(res => setUsage(res.data.usage));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Status WhatsApp" value={status?.status || '...'} />
        <Card title="Enviado no mês" value={usage.sent} />
        <Card title="Restante" value={usage.remaining} />
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Campanhas</h3>
        <Link href="/campanhas/nova" className="px-3 py-2 bg-indigo-500 rounded text-sm">
          Nova campanha
        </Link>
      </div>
      <div className="space-y-3">
        {campaigns?.map((c: any) => (
          <div key={c.id} className="border border-slate-800 p-3 rounded flex justify-between">
            <div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-xs text-slate-400">{c.status}</p>
            </div>
            <button className="text-indigo-300 text-sm">Repetir campanha</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: any }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-4 rounded">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
