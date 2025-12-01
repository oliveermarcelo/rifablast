import Link from 'next/link';

export default function Page() {
  return (
    <main className="space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <p className="uppercase text-xs text-indigo-300">SaaS para rifas</p>
          <h1 className="text-4xl font-bold">RifaBlast</h1>
          <p className="text-slate-300 mt-2">Dispare rifas no WhatsApp com filas seguras, limites de plano e relatórios.</p>
        </div>
        <Link href="/login" className="px-4 py-2 bg-indigo-500 rounded-md text-sm">Entrar</Link>
      </header>
      <section className="grid md:grid-cols-3 gap-6">
        {['Starter 1k', 'Pro 5k', 'Turbo 20k'].map(t => (
          <div key={t} className="border border-indigo-500/40 rounded-lg p-4 bg-slate-900">
            <h3 className="font-semibold">{t}</h3>
            <p className="text-sm text-slate-300 mt-2">Disparo em massa com Evolution API, fila BullMQ e limites automáticos.</p>
            <Link href="/login" className="text-indigo-300 text-sm mt-3 inline-block">Começar</Link>
          </div>
        ))}
      </section>
    </main>
  );
}
