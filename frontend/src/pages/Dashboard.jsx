import { useEffect, useState } from 'react';
import api from '../api/client';
import { getError } from '../api/getError';

const Card = ({ label, value }) => (
  <div className="bg-white p-6 rounded shadow">
    <p className="text-gray-500 text-sm">{label}</p>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data)).catch(err => setError(getError(err)));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p>Chargement...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card label="Total événements" value={data.totalEvents} />
        <Card label="Événements publiés" value={data.publishedEvents} />
        <Card label="Inscriptions du jour" value={data.todayRegistrations} />
      </div>
      <div className="bg-white rounded shadow p-4">
        <h2 className="font-semibold mb-3">Top 5 événements les plus remplis</h2>
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="py-2">Événement</th><th>Inscrits</th><th>Remplissage</th></tr></thead>
          <tbody>
            {data.topEvents.map(e => (
              <tr key={e.id} className="border-b">
                <td className="py-2">{e.title}</td>
                <td>{e.registered} / {e.maxParticipants}</td>
                <td>
                  <div className="w-40 bg-gray-200 rounded h-2 inline-block mr-2 align-middle">
                    <div className="bg-indigo-600 h-2 rounded" style={{ width: `${Math.min(e.fillRate, 100)}%` }} />
                  </div>
                  {e.fillRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}