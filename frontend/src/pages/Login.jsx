import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getError } from "../api/getError";

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [demoLoading, setDemoLoading] = useState(false);

    if(user) {return <Navigate to="/" replace/>}

    const onSubmit = async e => {
    e.preventDefault();
    setError('');
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(getError(err)); }
  };

  const onTryDemo = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await login('staff@eventhub.com', 'Password123!');
      navigate('/');
    } catch (err) {
      setError(getError(err));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={onSubmit} className="bg-white p-8 rounded shadow w-96 space-y-4">
        <h1 className="text-2xl font-bold">EventHub</h1>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input className="w-full border rounded p-2" type="email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="w-full border rounded p-2" type="password" placeholder="Mot de passe"
          value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="w-full bg-indigo-600 text-white rounded p-2">Se connecter</button>
        <button
          type="button"
          onClick={onTryDemo}
          disabled={demoLoading}
          className="w-full border border-indigo-600 text-red-600 rounded p-2 disabled:opacity-60"
        >
          {demoLoading ? 'Connexion…' : 'Try the demo'}
        </button>
      </form>
    </div>
  );
}
