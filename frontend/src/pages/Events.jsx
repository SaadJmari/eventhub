import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { getError } from '../api/getError';
import StatusBadge from '../components/StatusBadge';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/events', { params: { status: status || undefined, date: date || undefined } })
      .then(r => setEvents(r.data))
      .catch(err => setError(getError(err)));
  }, [status, date]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold mr-auto">Événements</h1>
        <select className="border rounded p-2" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="draft">draft</option>
          <option value="published">published</option>
          <option value="cancelled">cancelled</option>
        </select>
        <input type="date" className="border rounded p-2" value={date} onChange={e => setDate(e.target.value)} />
        <Link to="/events/new" className="bg-indigo-600 text-white px-4 py-2 rounded">Nouvel événement</Link>
      </div>
      {error && <p className="text-red-600">{error}</p>}
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b">
            <th className="p-3">Titre</th><th>Date</th><th>Lieu</th><th>Statut</th><th>Inscrits</th><th></th>
          </tr></thead>
          <tbody>
            {events.map(e => (
              <tr key={e.id} className="border-b">
                <td className="p-3">{e.title}</td>
                <td>{new Date(e.eventDate).toLocaleString()}</td>
                <td>{e.location}</td>
                <td><StatusBadge status={e.status} /></td>
                <td>{e.registeredCount} / {e.maxParticipants}</td>
                <td><Link className="text-indigo-600" to={`/events/${e.id}`}>Détails</Link></td>
              </tr>
            ))}
            {!events.length && <tr><td className="p-3" colSpan="6">Aucun événement</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}