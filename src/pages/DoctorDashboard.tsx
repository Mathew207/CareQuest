import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { ClipboardList, User, ShieldAlert, CheckCircle, RefreshCcw } from 'lucide-react';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]); // This would ideally be fetched from a /api/patients route
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [healthData, setHealthData] = useState<any>({ doctorNotes: '', diagnosis: '', recoveryPlan: '' });
  const [isCleared, setIsCleared] = useState(false);
  const [milestone, setMilestone] = useState(0);

  // Mocking patients for demo since we haven't built a full patient management API
  useEffect(() => {
    setPatients([
      { id: 'p1', name: 'James Wilson', procedure: 'Knee Arthroplasty', status: 'Recovering' },
      { id: 'p2', name: 'Maria Garcia', procedure: 'Cardiac Bypass', status: 'Stable' },
      { id: 'p3', name: 'Robert Smith', procedure: 'Dental Reconstruction', status: 'Pre-op' },
    ]);
  }, []);

  const selectPatient = async (p: any) => {
    setSelectedPatient(p);
    try {
      const record = await api.healthRecords.get(p.id);
      setHealthData(record.data);
      setIsCleared(record.isClearedForTravel);
      setMilestone(record.medicalMilestone);
    } catch (e) {
      setHealthData({ doctorNotes: '', diagnosis: '', recoveryPlan: '' });
      setIsCleared(false);
      setMilestone(0);
    }
  };

  const handleUpdate = async () => {
    if (!selectedPatient) return;
    try {
      await api.healthRecords.update({
        patientId: selectedPatient.id,
        data: healthData,
        isClearedForTravel: isCleared,
        medicalMilestone: milestone
      });
      alert("Ledger Updated Successfully");
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold">Unified Health Ledger</h1>
        <p className="text-slate-500">Manage patient travel eligibility and clinical milestones.</p>
      </header>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Patient List */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Current Patients</h3>
          {patients.map((p) => (
            <button 
              key={p.id}
              onClick={() => selectPatient(p)}
              className={`w-full text-left p-6 rounded-3xl border transition-all ${selectedPatient?.id === p.id ? 'bg-teal-800 border-teal-800 shadow-lg translate-x-2' : 'bg-white border-slate-100 hover:border-teal-200'}`}
            >
              <div className={`font-bold ${selectedPatient?.id === p.id ? 'text-white' : 'text-slate-900'}`}>{p.name}</div>
              <div className={`text-xs ${selectedPatient?.id === p.id ? 'text-teal-200' : 'text-slate-500'}`}>{p.procedure}</div>
            </button>
          ))}
        </div>

        {/* Ledger Control Case */}
        <div className="lg:col-span-3">
          {selectedPatient ? (
            <motion.div 
               initial={{ opacity: 0, y: 10 }} 
               animate={{ opacity: 1, y: 0 }}
               className="calm-card p-10 space-y-10"
            >
               <div className="flex justify-between items-center border-b border-slate-100 pb-8">
                  <div>
                    <h2 className="text-3xl font-bold">{selectedPatient.name}</h2>
                    <p className="text-teal-600 font-mono text-sm tracking-tighter uppercase">{selectedPatient.id}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-4">
                    <ShieldAlert className="text-amber-500" />
                    <div className="text-xs font-semibold text-slate-600">Surgical Integrity Hash:<br/><span className="text-slate-400">0x8a2f...91c0</span></div>
                  </div>
               </div>

               <div className="grid md:grid-cols-2 gap-12">
                 <div className="space-y-6">
                   <div className="space-y-2">
                     <label className="text-sm font-bold text-slate-700">Doctor Notes (AES-256 Encrypted)</label>
                     <textarea 
                        className="w-full h-32 px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all font-sans text-sm"
                        value={healthData.doctorNotes}
                        onChange={(e) => setHealthData({...healthData, doctorNotes: e.target.value})}
                        placeholder="Confidential observations..."
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-sm font-bold text-slate-700">Diagnosis</label>
                     <input 
                        type="text"
                        className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all font-sans text-sm"
                        value={healthData.diagnosis}
                        onChange={(e) => setHealthData({...healthData, diagnosis: e.target.value})}
                     />
                   </div>
                 </div>

                 <div className="space-y-8">
                   <div className="p-6 bg-slate-50 rounded-3xl space-y-4">
                      <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                        <RefreshCcw size={16} /> Progress Milestones
                      </h4>
                      <div className="space-y-3">
                        {[0, 1, 2, 3].map((m) => (
                          <button 
                            key={m}
                            onClick={() => setMilestone(m)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${milestone === m ? 'bg-teal-50 border-teal-200 text-teal-800 ring-2 ring-teal-100' : 'bg-white border-slate-100 grayscale opacity-60'}`}
                          >
                            <span className="text-xs font-bold uppercase tracking-wider">Milestone {m + 1}</span>
                            {milestone === m && <CheckCircle size={14} />}
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="flex items-center justify-between p-6 bg-teal-50 rounded-3xl border border-teal-100">
                      <div>
                        <div className="font-bold text-teal-900">Travel Clearance</div>
                        <p className="text-xs text-teal-700">Allow patient to unlock itinerary activities?</p>
                      </div>
                      <button 
                        onClick={() => setIsCleared(!isCleared)}
                        className={`w-14 h-8 rounded-full p-1 transition-colors ${isCleared ? 'bg-teal-600' : 'bg-slate-300'}`}
                      >
                        <div className={`w-6 h-6 bg-white rounded-full transition-transform ${isCleared ? 'translate-x-6' : ''}`}></div>
                      </button>
                   </div>

                   <button 
                    onClick={handleUpdate}
                    className="w-full btn-primary py-4 shadow-xl shadow-teal-900/10"
                   >
                     Finalize Ledger Entry
                   </button>
                 </div>
               </div>
            </motion.div>
          ) : (
            <div className="calm-card h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 space-y-4">
               <ClipboardList size={48} className="opacity-20" />
               <p className="font-serif italic">Select a patient to begin medical synchronization.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
