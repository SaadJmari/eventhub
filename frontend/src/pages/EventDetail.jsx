import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import { getError } from '../api/getError';
import StatusBadge from '../components/StatusBadge';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [regs, setRegs] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [e, r] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/registrations', { params: { eventId: id } })
      ]);
      setEvent(e.data);
      setRegs(r.data);
    } catch (err) { setError(getError(err)); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const changeEventStatus = async status => {
    if (status === 'cancelled' && !confirm('Annuler cet événement ?')) return;
    try { await api.patch(`/events/${id}/status`, { status }); setError(''); load(); }
    catch (err) { setError(getError(err)); }
  };

  const changeRegStatus = async (rid, status) => {
    try { await api.patch(`/registrations/${rid}/status`, { status }); setError(''); load(); }
    catch (err) { setError(getError(err)); }
  };

  if (!event) return <p>{error || 'Chargement...'}</p>;

  return (
    <div className="space-y-6">
      {error && <p className="text-red-600">{error}</p>}
      <div className="bg-white p-6 rounded shadow space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold mr-auto">{event.title}</h1>
          <StatusBadge status={event.status} />
        </div>
        <p>{event.description}</p>
        <p><b>Lieu :</b> {event.location}</p>
        <p><b>Date :</b> {new Date(event.eventDate).toLocaleString()}</p>
        <p><b>Inscrits :</b> {event.registeredCount} / {event.maxParticipants}</p>
        <div className="flex gap-2 pt-2">
          {event.status !== 'cancelled' && (
            <Link to={`/events/${id}/edit`} className="px-4 py-2 border rounded">Modifier</Link>
          )}
          {event.status === 'draft' && (
            <button onClick={() => changeEventStatus('published')} className="px-4 py-2 bg-green-600 text-white rounded">Publier</button>
          )}
          {event.status !== 'cancelled' && (
            <button onClick={() => changeEventStatus('cancelled')} className="px-4 py-2 bg-red-600 text-white rounded">Annuler</button>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow">
        <h2 className="font-semibold mb-3">Inscriptions</h2>
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="py-2">Participant</th><th>Email</th><th>Statut</th><th>Date</th></tr></thead>
          <tbody>
            {regs.map(r => (
              <tr key={r.id} className="border-b">
                <td className="py-2">{r.participantName}</td>
                <td>{r.participantEmail}</td>
                <td>
                  <select className="border rounded p-1" value={r.status}
                    disabled={event.status === 'cancelled'}
                    onChange={e => changeRegStatus(r.id, e.target.value)}>
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </td>
                <td>{new Date(r.createdAt).toLocaleString()}</td>
              </tr>
            ))}
            {!regs.length && <tr><td className="py-2" colSpan="4">Aucune inscription</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}