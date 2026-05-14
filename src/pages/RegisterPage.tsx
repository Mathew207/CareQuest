import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { UserPlus, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor' | 'nurse' | 'vendor'>('patient');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { token, user } = await api.auth.register({ email, password, name, role });
      login(token, user);
      if (user.role === 'patient') navigate('/dashboard');
      else if (user.role === 'doctor') navigate('/doctor');
      else if (user.role === 'nurse') navigate('/nurse');
    } catch (err: any) {
      if (err.message.includes('auth/operation-not-allowed')) {
        setError('Email/Password sign-up is not enabled in Firebase Console. Please enable it in Authentication > Sign-in method.');
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="calm-card p-12 w-full max-w-lg space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-teal-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
             <UserPlus className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Start Your Quest</h2>
          <p className="text-slate-500">Join the premium healthcare circle of Kerala.</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
             <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">Full Name</label>
                <input 
                  type="text" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all font-sans"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">Account Role</label>
                <select 
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all font-sans"
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                >
                  <option value="patient">Patient (Seeking Care)</option>
                  <option value="doctor">JCI Doctor</option>
                  <option value="nurse">Shadow Nurse</option>
                  <option value="vendor">Wellness Vendor</option>
                </select>
              </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Email Address</label>
            <input 
              type="email" 
              required 
              className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all font-sans"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
            <input 
              type="password" 
              required 
              className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all font-sans"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className="w-full btn-primary py-4 flex items-center justify-center gap-2">
            Begin Journey <ArrowRight size={18} />
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-500">Or continue with</span></div>
        </div>

        <button 
          onClick={async () => {
            try {
              const { token, user } = await api.auth.loginWithGoogle(role);
              login(token, user);
              if (user.role === 'patient') navigate('/dashboard');
              else if (user.role === 'doctor') navigate('/doctor');
              else if (user.role === 'nurse') navigate('/nurse');
            } catch (err: any) {
              setError(err.message);
            }
          }}
          className="w-full py-4 border-2 border-slate-100 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-all"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Google Account
        </button>

        <p className="text-center text-slate-500 text-sm">
          Already have a quest? <Link to="/login" className="text-teal-800 font-bold hover:underline">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
