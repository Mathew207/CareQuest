import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth.tsx';
import LandingPage from './pages/LandingPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import NurseDashboard from './pages/NurseDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ActivitiesPage from './pages/ActivitiesPage';
import { LogOut, Home, User, Heart, Map, ShieldCheck, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-6 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-teal-800 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-900/20 group-hover:rotate-12 transition-transform duration-500">
            <ShieldCheck className="text-teal-300" size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-teal-950 font-serif font-black text-xl leading-none">CureQuest</span>
            <span className="text-teal-600 font-bold text-[8px] uppercase tracking-widest leading-none mt-0.5">Kerala Enclave</span>
          </div>
        </Link>

        <div className="flex items-center gap-2 p-1.5 calm-glass rounded-[24px] border border-white/40 shadow-sm backdrop-blur-xl">
          <Link to="/" className="text-slate-600 hover:text-teal-800 transition-all font-bold text-xs px-6 py-2 rounded-full hover:bg-white/50">Experience</Link>
          <Link to="/quests" className="text-slate-600 hover:text-teal-800 transition-all font-bold text-xs px-6 py-2 rounded-full hover:bg-white/50 flex items-center gap-2">
            <Compass size={14} /> Catalog
          </Link>
          {user ? (
            <>
              {user.role === 'patient' && <Link to="/dashboard" className="text-slate-600 hover:text-teal-800 transition-all font-bold text-xs px-6 py-2 rounded-full hover:bg-white/50">My Quest</Link>}
              {user.role === 'doctor' && <Link to="/doctor" className="text-slate-600 hover:text-teal-800 transition-all font-bold text-xs px-6 py-2 rounded-full hover:bg-white/50">Ledger</Link>}
              {user.role === 'nurse' && <Link to="/nurse" className="text-slate-600 hover:text-teal-800 transition-all font-bold text-xs px-6 py-2 rounded-full hover:bg-white/50">Feed</Link>}
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-slate-500 hover:text-red-600 transition-all font-bold text-xs px-6 py-2 rounded-full hover:bg-red-50"
                id="logout-btn"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-teal-900 font-bold text-xs px-6 py-2 hover:bg-white/50 rounded-full transition-all">Portal Access</Link>
              <Link to="/register" className="bg-teal-900 text-white font-bold text-xs px-8 py-2.5 rounded-full shadow-lg shadow-teal-900/20 hover:scale-105 active:scale-95 transition-all">Start Assessment</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50 pt-24 pb-12">
        <Navbar />
        <main className="max-w-7xl mx-auto px-6">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/quests" element={<ActivitiesPage />} />
              <Route path="/dashboard" element={<PatientDashboard />} />
              <Route path="/doctor" element={<DoctorDashboard />} />
              <Route path="/nurse" element={<NurseDashboard />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </AuthProvider>
  );
}
