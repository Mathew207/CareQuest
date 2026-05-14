import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Map, ShieldCheck, Lock, Unlock, CheckCircle2, Waves, Heart, Soup, Microscope, Cpu, Info, Thermometer, Droplets, MapPin, Zap, ArrowRight, Compass, Video, X, PhoneOff, Mic, Camera as CameraIcon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [record, setRecord] = useState<any>(null);
  const [vitalsData, setVitalsData] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [itinerary, setItinerary] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingItinerary, setIsSavingItinerary] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callStatus, setCallStatus] = useState<'connecting' | 'active' | 'ended'>('connecting');
  const [showFeedbackOverlay, setShowFeedbackOverlay] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        setIsLoading(true);
        try {
          const [rec, vitals, acts, itin] = await Promise.all([
            api.healthRecords.get(user.id),
            api.vitals.get(user.id),
            api.travel.getActivities(),
            api.travel.getItinerary(user.id)
          ]);
          setRecord(rec);
          setVitalsData(vitals);
          setActivities(acts);
          setItinerary(itin.activityIds || []);
        } catch (error) {
          console.error("Failed to fetch dashboard data", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchData();
  }, [user]);

  const handleAddToItinerary = (activityId: string) => {
    if (!itinerary.includes(activityId)) {
      setItinerary(prev => [...prev, activityId]);
    }
  };

  const handleRemoveFromItinerary = (activityId: string) => {
    setItinerary(prev => prev.filter(id => id !== activityId));
  };

  const handleSaveItinerary = async () => {
    if (!user) return;
    setIsSavingItinerary(true);
    try {
      await api.travel.saveItinerary(itinerary);
    } catch (error) {
      console.error("Failed to save itinerary", error);
    } finally {
      setIsSavingItinerary(false);
    }
  };

  const startConsultation = () => {
    setIsCallActive(true);
    setCallStatus('connecting');
    setTimeout(() => setCallStatus('active'), 2000);
  };

  const endConsultation = () => {
    setCallStatus('ended');
    setTimeout(() => {
      setIsCallActive(false);
      setShowFeedbackOverlay(true);
    }, 1000);
  };

  const submitFeedback = async () => {
    if (feedbackRating === 0) return;
    setIsSubmittingFeedback(true);
    try {
      await api.consultations.submitFeedback({
        doctorId: record?.doctorId || "demo-doctor-id",
        rating: feedbackRating,
        comment: feedbackComment
      });
      setShowFeedbackOverlay(false);
      setFeedbackRating(0);
      setFeedbackComment("");
    } catch (error) {
      console.error("Failed to submit feedback", error);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const milestones = [
    { level: 0, label: "Initial Recovery", description: "Standard post-op rest in premium clinic." },
    { level: 1, label: "Stable Mobility", description: "Gentle physiotherapy in garden surroundings." },
    { level: 2, label: "Travel-Ready", description: "Cleared for short travel (Backwaters, Munnar)." },
    { level: 3, label: "Full Vitality", description: "Ready for adventurous escapes." },
  ];

  const recommendedActivities = activities
    .filter(act => {
      const isUnlocked = record?.medicalMilestone >= act.requiredMilestone && record?.isClearedForTravel;
      // Recommend activities that are exactly at current milestone or one below
      return isUnlocked && (act.requiredMilestone === record?.medicalMilestone || act.requiredMilestone === record?.medicalMilestone - 1);
    })
    .slice(0, 2);

  const recoveryVibe = record?.medicalMilestone >= 2 
    ? "https://images.unsplash.com/photo-1544735017-646ca17afec8?auto=format&fit=crop&q=80&w=1200" 
    : "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1200";

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight">Hello, {user?.name}</h1>
          <div className="flex items-center gap-2 text-slate-500">
            <MapPin size={16} className="text-teal-600" />
            <p>Kerala Health Enclave • JCI Recovery Zone B</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={async () => {
              if (user) {
                await api.demo.seed(user.id);
                window.location.reload();
              }
            }}
            className="text-xs font-bold bg-teal-50 text-teal-700 px-6 py-2 rounded-full border border-teal-100 hover:bg-teal-100 transition-all flex items-center gap-2"
          >
            <Zap size={14} /> Seed Demo Progress
          </button>
          <div className="flex items-center gap-2 px-6 py-2 bg-white rounded-full border border-slate-100 shadow-sm">
            <ShieldCheck className="text-teal-600" size={18} />
            <span className="text-sm font-semibold text-slate-700">AES-256 Ledger</span>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Recovery Hero Landscape */}
          <section className="relative h-64 w-full rounded-[40px] overflow-hidden group shadow-xl">
             <img 
               src={recoveryVibe}
               alt="Recovery Context"
               className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
               referrerPolicy="no-referrer"
               loading="lazy"
             />
             <div className="absolute inset-0 bg-linear-to-r from-teal-950/80 via-teal-950/20 to-transparent"></div>
             <div className="relative z-10 p-10 h-full flex flex-col justify-end">
                <div className="bg-teal-400/20 backdrop-blur-md border border-white/20 p-4 rounded-3xl max-w-sm">
                   <h2 className="text-white font-bold text-lg mb-1">Your Next Horizon</h2>
                   <p className="text-teal-50 text-xs opacity-90">
                     {record?.medicalMilestone >= 2 
                        ? "The Munnar highlands are ready for your arrival. Fresh air is your primary physiotherapy today." 
                        : "Focus on gentle breathing. Your current sterile enclave is optimized for biological tissue repair."}
                   </p>
                </div>
             </div>
          </section>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Recovery Ledger */}
            {isLoading ? (
              <div className="calm-card p-10 space-y-8 bg-linear-to-br from-white to-teal-50/30 animate-pulse">
                <div className="flex justify-between items-center border-b border-slate-100 pb-6">
                   <div className="h-6 w-32 bg-slate-200 rounded-lg"></div>
                   <div className="h-4 w-24 bg-slate-100 rounded-full"></div>
                </div>
                <div className="relative py-4 space-y-12">
                   <div className="h-1 bg-slate-100 w-full rounded-full"></div>
                   <div className="flex justify-between">
                      <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                      <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                      <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                      <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                   </div>
                </div>
                <div className="h-32 bg-white/80 rounded-3xl border border-teal-50"></div>
              </div>
            ) : (
              <div className="calm-card p-10 space-y-8 bg-linear-to-br from-white to-teal-50/30">
                <div className="flex justify-between items-center border-b border-slate-100 pb-6">
                   <h2 className="text-xl font-bold flex items-center gap-2">
                     <Activity className="text-teal-600" /> Bio-Ledger
                   </h2>
                   <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${record?.isClearedForTravel ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-500'}`}>
                     {record?.isClearedForTravel ? 'Travel Ready' : 'In-Clinic Phase'}
                   </div>
                </div>

                <div className="relative py-4">
                   <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 rounded-full"></div>
                   <div 
                     className="absolute top-1/2 left-0 h-1 bg-teal-600 -translate-y-1/2 transition-all duration-1000 rounded-full shadow-[0_0_15px_rgba(13,148,136,0.5)]" 
                     style={{ width: `${(record?.medicalMilestone || 0) / 3 * 100}%` }}
                   ></div>
                   <div className="flex justify-between relative">
                     {milestones.map((m) => (
                       <div key={m.level} className="flex flex-col items-center gap-3">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 z-10 shadow-sm ${record?.medicalMilestone >= m.level ? 'bg-teal-600 text-white scale-110' : 'bg-white border-2 border-slate-100 text-slate-300'}`}>
                           {record?.medicalMilestone >= m.level ? <CheckCircle2 size={20} /> : m.level + 1}
                         </div>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="bg-white/80 p-6 rounded-3xl border border-teal-100 shadow-sm relative group overflow-hidden">
                      <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Microscope size={64} />
                      </div>
                      <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <Info size={16} className="text-teal-600" /> Clinical Directives
                      </h4>
                      <p className="text-slate-600 text-sm leading-relaxed italic mb-6">
                        "{record?.data?.doctorNotes || "Waiting for latest surgical review. Keep resting and following the Ayurvedic nutrition plan."}"
                      </p>
                      <div className="bg-teal-50 border border-teal-100 p-4 rounded-2xl mb-6 flex items-start gap-3">
                        <Zap size={16} className="text-teal-600 mt-1 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-teal-900">Flexible Scheduling</p>
                          <p className="text-[10px] text-teal-700">You are in control. You can decide your preferred consultation date and skip all waiting lists.</p>
                        </div>
                      </div>
                      <button 
                        onClick={startConsultation}
                        className="w-full py-3 bg-teal-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-teal-800 transition-all shadow-lg shadow-teal-900/10 group-hover:scale-[1.02] active:scale-[0.98]"
                      >
                         <Video size={18} /> Start Video Consultation
                      </button>
                   </div>
                </div>
              </div>
            )}

            {/* Vitals Summary Chart */}
            {isLoading ? (
              <div className="calm-card p-10 space-y-6 animate-pulse">
                <div className="flex justify-between items-center border-b border-slate-100 pb-6">
                  <div className="h-6 w-40 bg-slate-200 rounded-lg"></div>
                  <div className="h-2 w-8 bg-slate-100 rounded-full"></div>
                </div>
                <div className="h-[250px] bg-slate-50 rounded-3xl"></div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="h-16 bg-slate-50 rounded-2xl"></div>
                   <div className="h-16 bg-slate-50 rounded-2xl"></div>
                </div>
              </div>
            ) : (
              <div className="calm-card p-10 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-6">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Heart className="text-red-500" /> Shadow Nurse Feed
                  </h2>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
                    <span className="text-[10px] font-bold text-slate-400">LIVE SENSORS</span>
                  </div>
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={vitalsData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="timestamp" hide />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                      />
                      <Line type="monotone" dataKey="pulse" stroke="#0d9488" strokeWidth={4} dot={false} activeDot={{ r: 8, fill: '#0d9488', stroke: 'white', strokeWidth: 2 }} />
                      <Line type="monotone" dataKey="oxygenLevel" stroke="#3b82f6" strokeWidth={4} dot={false} activeDot={{ r: 8, fill: '#3b82f6', stroke: 'white', strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-teal-100 text-teal-700 rounded-lg"><Activity size={16} /></div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Avg Pulse</div>
                        <div className="text-sm font-bold">72 BPM</div>
                      </div>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-blue-100 text-blue-700 rounded-lg"><Droplets size={16} /></div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Avg SpO2</div>
                        <div className="text-sm font-bold">98%</div>
                      </div>
                   </div>
                </div>
              </div>
            )}
          </div>

          {/* Experience Grid */}
          <section className="space-y-6">
             <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">Your Recovery Quests</h2>
                  <p className="text-slate-500">Curated by our tourism-therapy desk.</p>
                </div>
             </div>

             {/* Recommended Section */}
             {recommendedActivities.length > 0 && (
               <div className="bg-linear-to-r from-teal-900 to-teal-800 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-teal-400/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-150 transition-transform duration-1000"></div>
                  <div className="relative z-10 space-y-6">
                     <div className="flex items-center gap-2">
                        <div className="bg-teal-400 p-2 rounded-xl text-teal-950"><Zap size={20} fill="currentColor" /></div>
                        <div>
                          <h3 className="text-xl font-bold">Recommended for Your Phase</h3>
                          <p className="text-teal-200 text-xs font-medium">Physique-matched therapeutic escapes.</p>
                        </div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                        {recommendedActivities.map(activity => (
                          <div key={`rec-${activity.id}`} className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex items-center justify-between group/card hover:bg-white/20 transition-all">
                             <div className="flex items-center gap-4">
                                <div className="p-3 bg-teal-400/20 rounded-xl text-teal-300">
                                   {activity.category === 'Wellness' ? <Soup size={20} /> : <Compass size={20} />}
                                </div>
                                <div>
                                   <p className="font-bold text-white">{activity.name}</p>
                                   <p className="text-[10px] text-teal-200 uppercase font-black tracking-widest">{activity.category} • Stage {activity.requiredMilestone + 1}</p>
                                </div>
                             </div>
                             <button 
                                onClick={() => handleAddToItinerary(activity.id)}
                                disabled={itinerary.includes(activity.id)}
                                className={`p-2 rounded-full transition-all ${itinerary.includes(activity.id) ? 'bg-teal-400 text-teal-950 cursor-default' : 'bg-white text-teal-900 opacity-0 group-hover/card:opacity-100 -translate-x-2 group-hover/card:translate-x-0'}`}
                             >
                                {itinerary.includes(activity.id) ? <CheckCircle2 size={16} /> : <ArrowRight size={16} />}
                             </button>
                          </div>
                        ))}
                     </div>
                  </div>
               </div>
             )}

             <div className="grid md:grid-cols-3 gap-6">
                {activities.slice(0, 3).map((activity) => {
                   const isUnlocked = record?.medicalMilestone >= activity.requiredMilestone && record?.isClearedForTravel;
                   return (
                    <div 
                      key={activity.id} 
                      className={`calm-card overflow-hidden group border-2 transition-all ${isUnlocked ? 'border-teal-100' : 'border-slate-50 opacity-40'}`}
                    >
                       <div className="h-32 bg-slate-100 relative overflow-hidden">
                          {activity.imageUrl && (
                            <img 
                              src={activity.imageUrl} 
                              alt={activity.name}
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                              referrerPolicy="no-referrer"
                              loading="lazy"
                            />
                          )}
                          <div className={`absolute inset-0 bg-linear-to-br transition-opacity ${isUnlocked ? 'from-teal-600/30 to-blue-600/30 group-hover:opacity-40' : 'from-slate-200 to-slate-200/80'}`}></div>
                          {!isUnlocked && (
                            <div className="absolute inset-0 flex items-center justify-center text-teal-900/50 backdrop-blur-[2px]">
                               <Lock size={24} />
                            </div>
                          )}
                       </div>
                       <div className="p-6 space-y-2">
                          <h4 className="font-bold text-slate-900">{activity.name}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2">{activity.description}</p>
                          <div className="pt-2 flex justify-between items-center">
                             <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded uppercase tracking-tighter">
                               {activity.category}
                             </span>
                             {isUnlocked && (
                               <button 
                                 onClick={() => handleAddToItinerary(activity.id)}
                                 disabled={itinerary.includes(activity.id)}
                                 className={`p-1 rounded-full transition-colors ${itinerary.includes(activity.id) ? 'text-teal-600 bg-teal-50' : 'text-slate-400 hover:text-teal-600'}`}
                               >
                                  {itinerary.includes(activity.id) ? <CheckCircle2 size={16} /> : <ArrowRight size={14} />}
                               </button>
                             )}
                          </div>
                       </div>
                    </div>
                   );
                })}
             </div>
          </section>
        </div>

          {/* Sidebar: Facility Intel */}
          <aside className="space-y-8">
             {/* New Itinerary Section */}
             <div className="calm-card p-8 bg-teal-50/50 border-2 border-teal-100 space-y-6">
                <div className="flex justify-between items-center">
                   <h3 className="text-xl font-bold flex items-center gap-2">
                     <Map size={20} className="text-teal-700" /> My Quest Map
                   </h3>
                   {itinerary.length > 0 && (
                     <button 
                       onClick={handleSaveItinerary}
                       disabled={isSavingItinerary}
                       className="text-[10px] font-black uppercase tracking-widest text-teal-700 hover:underline"
                     >
                        {isSavingItinerary ? 'Saving...' : 'Save Changes'}
                     </button>
                   )}
                </div>

                <div className="space-y-3">
                   {itinerary.length > 0 ? (
                      itinerary.map(id => {
                        const act = activities.find(a => a.id === id);
                        if (!act) return null;
                        return (
                          <div key={`itin-${id}`} className="bg-white p-4 rounded-2xl border border-teal-100/50 flex justify-between items-center group">
                             <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-700">
                                   {act.category === 'Wellness' ? <Soup size={14} /> : <Waves size={14} />}
                                </div>
                                <div>
                                   <p className="text-xs font-bold text-slate-800">{act.name}</p>
                                   <p className="text-[10px] text-slate-400 capitalize">{act.category}</p>
                                </div>
                             </div>
                             <button 
                               onClick={() => handleRemoveFromItinerary(id)}
                               className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                <Lock size={14} />
                             </button>
                          </div>
                        );
                      })
                   ) : (
                      <div className="text-center py-6 space-y-2">
                         <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                            <Compass size={20} className="text-slate-300" />
                         </div>
                         <p className="text-xs text-slate-500 italic">No activities in your map yet.</p>
                      </div>
                   )}
                </div>
                
                {itinerary.length > 0 && (
                  <div className="pt-4 border-t border-teal-100 flex justify-between items-center px-2">
                     <span className="text-[10px] font-bold text-slate-400 uppercase">Selected Quests</span>
                     <span className="text-sm font-bold text-teal-950 font-serif">{itinerary.length}</span>
                  </div>
                )}
             </div>

             <div className="calm-card p-8 bg-slate-900 text-white space-y-6">
              <div className="flex items-center gap-2 text-teal-400 font-bold uppercase tracking-widest text-[10px]">
                <Cpu size={14} /> System Infrastructure
              </div>
              <h3 className="text-2xl font-bold">Smart Enclave Intelligence</h3>
              <div className="space-y-4">
                 <div className="flex items-start gap-3">
                    <CheckCircle2 size={16} className="text-teal-400 mt-1" />
                    <div>
                      <p className="text-sm font-bold">JCI-Smart Infrastructure</p>
                      <p className="text-[10px] text-slate-400 leading-relaxed">Your room is integrated with a HEPA-13 air filtration and 24/7 biometric sync.</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-3">
                    <CheckCircle2 size={16} className="text-teal-400 mt-1" />
                    <div>
                      <p className="text-sm font-bold">Robotic Surgery Node</p>
                      <p className="text-[10px] text-slate-400 leading-relaxed">Precision-matched credentials with Da Vinci robotic nodes.</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-3">
                    <CheckCircle2 size={16} className="text-teal-400 mt-1" />
                    <div>
                      <p className="text-sm font-bold">Shadow Nurse 2.0</p>
                      <p className="text-[10px] text-slate-400 leading-relaxed">Dedicated professional monitoring your AI-ledger 24/7.</p>
                    </div>
                 </div>
              </div>
              <div className="pt-4 border-t border-slate-800">
                <button className="w-full py-4 bg-teal-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-teal-500 transition-colors">
                  <ShieldCheck size={18} /> View Security Audit
                </button>
              </div>
           </div>

           <div className="calm-card p-8 space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Thermometer size={18} className="text-orange-500" /> Ayurvedic Sync
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your medical milestone level <strong>{record?.medicalMilestone || 0}</strong> aligns with our signature "Prana Recovery" diet.
              </p>
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 space-y-2">
                 <div className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">Recommended Today</div>
                 <div className="font-bold text-slate-900">Turmeric Infused Recovery Congee</div>
                 <p className="text-[10px] text-amber-700">Optimized for anti-inflammatory tissue repair.</p>
              </div>
           </div>
        </aside>
      </div>

      {/* Video Consultation Overlay */}
      <AnimatePresence>
        {isCallActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
          >
             <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               exit={{ scale: 0.9, y: 20 }}
               className="w-full max-w-5xl h-full max-h-[800px] bg-slate-900 rounded-[40px] overflow-hidden flex flex-col relative border border-white/10 shadow-2xl"
             >
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-teal-500 flex items-center justify-center text-white font-bold">
                        DR
                      </div>
                      <div>
                         <p className="font-bold text-white">Dr. Rajeev Menon</p>
                         <p className="text-[10px] text-teal-400 uppercase font-black tracking-widest flex items-center gap-2">
                           <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-pulse"></span> {callStatus === 'connecting' ? 'Connecting Secure Line...' : 'Active Consultation'}
                         </p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-bold text-slate-400 flex items-center gap-2">
                        <Lock size={12} /> END-TO-END ENCRYPTED
                      </div>
                      <button onClick={endConsultation} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
                        <X size={20} />
                      </button>
                   </div>
                </div>

                {/* Video Area */}
                <div className="flex-1 relative bg-black/40 flex items-center justify-center overflow-hidden">
                   {callStatus === 'connecting' ? (
                      <div className="text-center space-y-4">
                         <div className="w-20 h-20 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin mx-auto"></div>
                         <p className="text-slate-400 font-medium">Bypassing local hospital firewalls...</p>
                      </div>
                   ) : (
                      <div className="absolute inset-0">
                         <img 
                           src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=2000" 
                           className="w-full h-full object-cover opacity-80"
                           alt="Doctor view"
                         />
                         <div className="absolute inset-0 bg-linear-to-t from-slate-900/60 to-transparent"></div>
                      </div>
                   )}

                   {/* Self View */}
                   <div className="absolute bottom-8 right-8 w-48 h-64 rounded-3xl bg-slate-800 border-2 border-white/20 overflow-hidden shadow-2xl">
                      <img 
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400" 
                        className="w-full h-full object-cover grayscale opacity-60"
                        alt="Your view"
                      />
                      <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
                         <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                         <span className="text-[10px] font-bold text-white uppercase">REC</span>
                      </div>
                   </div>
                </div>

                {/* Footer Controls */}
                <div className="p-8 border-t border-white/5 bg-slate-900/80 backdrop-blur-md flex justify-center items-center gap-6">
                   <button className="w-14 h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full flex items-center justify-center text-white transition-all scale-100 hover:scale-110 active:scale-95">
                      <Mic size={24} />
                   </button>
                   <button className="w-14 h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full flex items-center justify-center text-white transition-all scale-100 hover:scale-110 active:scale-95">
                      <CameraIcon size={24} />
                   </button>
                   <button 
                     onClick={endConsultation}
                     className="px-10 h-14 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center gap-3 text-white font-bold transition-all scale-100 hover:scale-105 active:scale-95 shadow-xl shadow-red-600/20"
                   >
                      <PhoneOff size={24} /> End Session
                   </button>
                   <button className="w-14 h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full flex items-center justify-center text-white transition-all scale-100 hover:scale-110 active:scale-95">
                      <Info size={24} />
                   </button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post-Consultation Feedback Overlay */}
      <AnimatePresence>
        {showFeedbackOverlay && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-teal-950/40 backdrop-blur-md flex items-center justify-center p-6"
          >
             <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               className="w-full max-w-lg bg-white rounded-[40px] p-10 shadow-2xl relative overflow-hidden"
             >
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-full -mr-16 -mt-16"></div>
                <div className="relative space-y-8">
                   <div className="text-center space-y-2">
                      <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                         <Heart size={32} />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900">How was your call?</h3>
                      <p className="text-slate-500 text-sm">Your feedback helps us refine the Kerala recovery experience.</p>
                   </div>

                   <div className="flex justify-center gap-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button 
                          key={star}
                          onClick={() => setFeedbackRating(star)}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${feedbackRating >= star ? 'bg-amber-400 text-white scale-110 shadow-lg shadow-amber-400/20' : 'bg-slate-50 text-slate-300 hover:bg-slate-100'}`}
                        >
                           <Zap size={24} fill={feedbackRating >= star ? "currentColor" : "none"} />
                        </button>
                      ))}
                   </div>

                   <div className="space-y-4">
                      <textarea 
                        placeholder="Any specific thoughts on Dr. Menon's guidance? (Optional)"
                        value={feedbackComment}
                        onChange={(e) => setFeedbackComment(e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-3xl text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 min-h-[120px] resize-none"
                      />
                      <div className="flex gap-4">
                         <button 
                           onClick={() => setShowFeedbackOverlay(false)}
                           className="flex-1 py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors"
                         >
                            Skip
                         </button>
                         <button 
                           onClick={submitFeedback}
                           disabled={feedbackRating === 0 || isSubmittingFeedback}
                           className="flex-[2] py-4 bg-teal-900 text-white rounded-2xl font-bold hover:bg-teal-800 transition-all shadow-xl shadow-teal-900/20 disabled:opacity-50 disabled:shadow-none"
                         >
                            {isSubmittingFeedback ? 'Submitting...' : 'Submit Rating'}
                         </button>
                      </div>
                   </div>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

