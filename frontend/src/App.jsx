import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import EventForm from './pages/EventForm';
import EventDetail from './pages/EventDetail';
import Participants from './pages/Participants';
import RegisterForm from './pages/RegisterForm';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route element={<ProtectedRoute><Layout/></ProtectedRoute>}>
            <Route path="/" element={<Dashboard/>}/>
            <Route path="/events" element={<Events/>}/>
            <Route path="/events/new" element={<EventForm/>}/>
            <Route path="/events/:id" element={<EventDetail/>}/>
            <Route path="/events/:id/edit" element={<EventForm/>}/>
            <Route path="/participants" element={<Participants/>}/>
            <Route path="/register" element={<RegisterForm/>}/>
          </Route>
          <Route path="*" element={<Navigate to="/"/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};