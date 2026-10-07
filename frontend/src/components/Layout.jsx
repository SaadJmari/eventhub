import { NavLink, Outlet} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
    const {user, logout} = useAuth();
    const link = ({ isActive }) => `px-3 py-2 rounded ${isActive ? 'bg-indigo-600 text-white': 'hover:bg-gray-200'}`;

    return (
        <div className='min-h-screen bg-gray-50'>
            <nav className='flex items-center gap-2 bg-white shadow px-6py-3'>
                <span className='font-bold mr-4'>EventHub</span>
                <NavLink to="/" end className={link}>Dashboard</NavLink>
                <NavLink to="/events" className={link}>Evenement</NavLink>
                <NavLink to="/participants" className={link}>Participants</NavLink>
                <NavLink to="/register" className={link}>Inscription</NavLink>
                <span className='ml-auto text-sm'>{user.fullName} ({user.role})</span>
                <button onClick={logout} className='px-3 py-1 bg-red-500 text-white rounded'>Logout</button>
            </nav>
            <main className='max-w-6xl mx-auto p-6'><Outlet/></main>
        </div>
    );
};