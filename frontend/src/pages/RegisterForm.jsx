import { useEffect, useState } from 'react';
import api from '../api/client';
import { getError } from '../api/getError';

export default function RegisterForm() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [eventId, setEventId] = useState('');
  const [participantId, setParticipantId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    Promise.all([api.get('/events', { params: { status: 'published' } }), api.get('/participants')])
      .then(([e, p]) => { setEvents(e.data); setParticipants(p.data); })
      .catch(err => setError(getError(err)));
  }, []);

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/registrations', { eventId, participantId });
      setSuccess('Inscription créée');
      setParticipantId('');
    } catch (err) { setError(getError(err)); }
  };

  return (
    <form onSubmit={onSubmit} className="bg-white p-6 rounded shadow max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Inscrire un participant</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {success && <p className="text-green-600 text-sm">{success}</p>}
      <select className="w-full border rounded p-2" value={eventId} onChange={e => setEventId(e.target.value)} required>
        <option value="">-- Événement publié --</option>
        {events.map(ev => (
          <option key={ev.id} value={ev.id}>{ev.title} ({ev.registeredCount}/{ev.maxParticipants})</option>
        ))}
      </select>
      <select className="w-full border rounded p-2" value={participantId} onChange={e => setParticipantId(e.target.value)} required>
        <option value="">-- Participant --</option>
        {participants.map(p => <option key={p.id} value={p.id}>{p.fullName} — {p.email}</option>)}
      </select>
      <button className="bg-indigo-600 text-white px-4 py-2 rounded">Inscrire</button>
    </form>
  );
}