import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { Activity, Thermometer, UserSearch, Save, Heart, Wind } from 'lucide-react';

export default function NurseDashboard() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<any[]>([]); 
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [vitals, setVitals] = useState({
    bloodPressure: '120/80',
    pulse: 72,
    temperature: '98.6',
    oxygenLevel: 98
  });

  useEffect(() => {
    // Mock patient list
    setPatients([
      { id: 'p1', name: 'James Wilson', procedure: 'Knee Arthroplasty', room: 'Suite 402' },
      { id: 'p2', name: 'Maria Garcia', procedure: 'Cardiac Bypass', room: 'Suite 101' },
      { id: 'p3', name: 'Robert Smith', procedure: 'Dental Reconstruction', room: 'Suite 205' },
    ]);
  }, []);

  const handleSaveVitals = async () => {
    if (!selectedPatient) return;
    try {
      await api.vitals.create({
        patientId: selectedPatient.id,
        ...vitals
      });
      alert(`Vitals Logged for ${selectedPatient.name}`);
      // Clear or keep? usually keep and just update
    } catch (e: any) {
      alert(e.message);
    }
  };

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold">Shadow Nurse Hub</h1>
        <p className="text-slate-500">Log recovery vitals for synchronized patient care.</p>
      </header>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Search & List */}
        <div className="space-y-6">
           <div className="relative">
             <UserSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
             <input 
                type="text"
                placeholder="Find patient..."
                className="w-full pl-12 pr-6 py-3 rounded-2xl bg-white border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 shadow-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
             />
           </div>
           <div className="space-y-3">
              {filtered.map(p => (
                <button 
                  key={p.id}
                  onClick={() => setSelectedPatient(p)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all ${selectedPatient?.id === p.id ? 'bg-teal-50 border-teal-200' : 'bg-white border-slate-100 hover:border-teal-100'}`}
                >
                  <div className="font-bold text-slate-800">{p.name}</div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex justify-between">
                    <span>{p.room}</span>
                    <span className="text-teal-600">{p.procedure}</span>
                  </div>
                </button>
              ))}
           </div>
        </div>

        {/* Vital Entry Form */}
        <div className="lg:col-span-3">
           {selectedPatient ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="calm-card p-12 space-y-10"
              >
                 <div className="flex items-center gap-4 border-b border-slate-100 pb-8">
                    <div className="w-16 h-16 bg-slate-100 rounded-full overflow-hidden flex items-center justify-center text-slate-400">
                      <Heart size={32} />
                    </div>
                    <div>
                       <h2 className="text-2xl font-bold">{selectedPatient.name}</h2>
                       <div className="text-sm font-semibold text-slate-500">Post-Op Recovery Phase: Stable</div>
                    </div>
                 </div>

                 <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                         <Activity size={12} className="text-red-500" /> Blood Pressure
                       </label>
                       <input 
                         type="text"
                         className="w-full text-2xl font-bold px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-red-500 transition-all font-mono"
                         value={vitals.bloodPressure}
                         onChange={(e) => setVitals({...vitals, bloodPressure: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                         <Heart size={12} className="text-rose-500" /> Pulse (BPM)
                       </label>
                       <input 
                         type="number"
                         className="w-full text-2xl font-bold px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-rose-500 transition-all font-mono"
                         value={vitals.pulse}
                         onChange={(e) => setVitals({...vitals, pulse: parseInt(e.target.value)})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                         <Thermometer size={12} className="text-orange-500" /> Temperature (°F)
                       </label>
                       <input 
                         type="text"
                         className="w-full text-2xl font-bold px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-orange-500 transition-all font-mono"
                         value={vitals.temperature}
                         onChange={(e) => setVitals({...vitals, temperature: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                         <Wind size={12} className="text-blue-500" /> Oxygen Level (%)
                       </label>
                       <input 
                         type="number"
                         className="w-full text-2xl font-bold px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-blue-500 transition-all font-mono"
                         value={vitals.oxygenLevel}
                         onChange={(e) => setVitals({...vitals, oxygenLevel: parseInt(e.target.value)})}
                       />
                    </div>
                 </div>

                 <button 
                  onClick={handleSaveVitals}
                  className="w-full bg-slate-900 text-white rounded-3xl py-5 font-bold flex items-center justify-center gap-3 hover:bg-black transition-all"
                 >
                   <Save size={20} /> Sync Vitals to Patient Ledger
                 </button>
              </motion.div>
           ) : (
              <div className="calm-card h-full min-h-[400px] flex flex-col items-center justify-center text-slate-300">
                <Activity size={64} className="opacity-10 mb-4" />
                <p className="font-serif italic">Select a patient room to update vital logs.</p>
              </div>
           )}
        </div>
      </div>
    </div>
  );
}
