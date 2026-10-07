import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { getError } from '../api/getError';

const toLocalInput = d => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};

export default function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', location: '', eventDate: '', maxParticipants: 10 });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/events/${id}`).then(({ data }) => setForm({
      title: data.title,
      description: data.description || '',
      location: data.location,
      eventDate: toLocalInput(data.eventDate),
      maxParticipants: data.maxParticipants
    })).catch(err => setError(getError(err)));
  }, [id]);

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    const payload = { ...form, eventDate: new Date(form.eventDate).toISOString(), maxParticipants: Number(form.maxParticipants) };
    try {
      if (id) await api.put(`/events/${id}`, payload);
      else await api.post('/events', payload);
      navigate('/events');
    } catch (err) { setError(getError(err)); }
  };

  return (
    <form onSubmit={onSubmit} className="bg-white p-6 rounded shadow max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">{id ? 'Modifier' : 'Nouvel'} événement</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <input className="w-full border rounded p-2" placeholder="Titre" value={form.title} onChange={set('title')} required />
      <textarea className="w-full border rounded p-2" placeholder="Description" rows="4" value={form.description} onChange={set('description')} />
      <input className="w-full border rounded p-2" placeholder="Lieu" value={form.location} onChange={set('location')} required />
      <input className="w-full border rounded p-2" type="datetime-local" value={form.eventDate} onChange={set('eventDate')} required />
      <input className="w-full border rounded p-2" type="number" min="1" placeholder="Max participants"
        value={form.maxParticipants} onChange={set('maxParticipants')} required />
      <div className="flex gap-2">
        <button className="bg-indigo-600 text-white px-4 py-2 rounded">Enregistrer</button>
        <button type="button" onClick={() => navigate('/events')} className="px-4 py-2 rounded border">Annuler</button>
      </div>
    </form>
  );
}