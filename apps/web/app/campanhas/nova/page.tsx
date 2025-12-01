'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const templates = [
  'Olá {nome}! Estou com uma rifa nova, prêmio incrível! Quer garantir seu número?',
  '{nome}, promo relâmpago: números com desconto hoje! Responda já.',
  'Envio o comprovante e link {link} para você acompanhar a rifa. Bora participar?'
];

export default function NovaCampanha() {
  const [listId, setListId] = useState('');
  const [message, setMessage] = useState(templates[0]);
  const [name, setName] = useState('');
  const [lists, setLists] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    axios
      .get('/api/contacts/lists', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(res => setLists(res.data));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await axios.post(
      '/api/campaigns',
      { name, message, listId },
      { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    );
    router.push('/dashboard');
  }

  return (
    <div className="space-y-4 max-w-xl">
      <h2 className="text-2xl font-semibold">Nova campanha</h2>
      <form className="space-y-3" onSubmit={submit}>
        <input
          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded"
          placeholder="Nome da campanha"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <select
          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded"
          value={listId}
          onChange={e => setListId(e.target.value)}
        >
          <option>Selecione a lista</option>
          {lists.map(l => (
            <option key={l.id} value={l.id}>
              {l.name} ({l.contacts.length} contatos)
            </option>
          ))}
        </select>
        <textarea
          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded h-40"
          value={message}
          onChange={e => setMessage(e.target.value)}
        />
        <div className="flex gap-2 flex-wrap">
          {templates.map(t => (
            <button
              type="button"
              key={t}
              onClick={() => setMessage(t)}
              className="text-xs bg-slate-800 px-2 py-1 rounded border border-slate-700"
            >
              Usar template
            </button>
          ))}
        </div>
        <button className="bg-indigo-500 px-4 py-2 rounded">Criar e disparar</button>
      </form>
    </div>
  );
}
