'use client';
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('demo@rifa.com');
  const [password, setPassword] = useState('123456');
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await axios.post('/api/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    router.push('/dashboard');
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">Entrar</h2>
      <form onSubmit={submit} className="space-y-4">
        <input
          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email"
        />
        <input
          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Senha"
        />
        <button className="w-full bg-indigo-500 py-2 rounded">Entrar</button>
      </form>
    </div>
  );
}
