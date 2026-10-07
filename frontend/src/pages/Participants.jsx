import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import { getError } from '../api/getError';

const empty = { fullName: '', email: '', phone: '' };

export default function Participants() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/participants', { params: { search: search || undefined } });
      setList(data);
    } catch (err) { setError(getError(err)); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    const payload = { ...form, phone: form.phone || null };
    try {
      if (editingId) await api.put(`/participants/${editingId}`, payload);
      else await api.post('/participants', payload);
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) { setError(getError(err)); }
  };

  const edit = p => {
    setEditingId(p.id);
    setForm({ fullName: p.fullName, email: p.email, phone: p.phone || '' });
  };

  const remove = async id => {
    if (!confirm('Supprimer ce participant ?')) return;
    try { await api.delete(`/participants/${id}`); load(); }
    catch (err) { setError(getError(err)); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Participants</h1>
      {error && <p className="text-red-600">{error}</p>}

      <form onSubmit={onSubmit} className="bg-white p-4 rounded shadow grid grid-cols-1 md:grid-cols-4 gap-3">
        <input className="border rounded p-2" placeholder="Nom complet" value={form.fullName} onChange={set('fullName')} required />
        <input className="border rounded p-2" type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input className="border rounded p-2" placeholder="Téléphone (optionnel)" value={form.phone} onChange={set('phone')} />
        <div className="flex gap-2">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded">{editingId ? 'Modifier' : 'Ajouter'}</button>
          {editingId && (
            <button type="button" className="border px-4 py-2 rounded"
              onClick={() => { setEditingId(null); setForm(empty); }}>Annuler</button>
          )}
        </div>
      </form>

      <input className="border rounded p-2 w-full md:w-96" placeholder="Rechercher par nom ou email..."
        value={search} onChange={e => setSearch(e.target.value)} />

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="p-3">Nom</th><th>Email</th><th>Téléphone</th><th>Créé le</th><th></th></tr></thead>
          <tbody>
            {list.map(p => (
              <tr key={p.id} className="border-b">
                <td className="p-3">{p.fullName}</td>
                <td>{p.email}</td>
                <td>{p.phone}</td>
                <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                <td className="space-x-3">
                  <button className="text-indigo-600" onClick={() => edit(p)}>Éditer</button>
                  <button className="text-red-600" onClick={() => remove(p.id)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td className="p-3" colSpan="5">Aucun participant</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}