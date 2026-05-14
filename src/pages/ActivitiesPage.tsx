import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Map, Waves, Soup, Lock, Unlock, ArrowRight, Compass, Filter, Search, Tag, DollarSign, Activity } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';

interface TravelActivity {
  id: string;
  name: string;
  description: string;
  requiredMilestone: number;
  category: string;
  priceRange: string;
  imageUrl: string;
}

export default function ActivitiesPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<TravelActivity[]>([]);
  const [record, setRecord] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('All');
  const [priceFilter, setPriceFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['All', 'Wellness', 'Leisure', 'Culture'];
  const priceRanges = ['All', '$', '$$', '$$$'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [acts, rec] = await Promise.all([
          api.travel.getActivities(),
          user ? api.healthRecords.get(user.id).catch(() => null) : Promise.resolve(null)
        ]);
        setActivities(acts);
        setRecord(rec);
      } catch (error) {
        console.error("Failed to fetch activities", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredActivities = activities.filter(act => {
    const matchesFilter = filter === 'All' || act.category === filter;
    const matchesPrice = priceFilter === 'All' || act.priceRange === priceFilter;
    const matchesSearch = act.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          act.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesPrice && matchesSearch;
  });

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-700">
      {/* Hero Header */}
      <section className="relative h-[400px] rounded-[40px] overflow-hidden flex items-center justify-center">
        <img 
          src="https://images.unsplash.com/photo-1544735017-646ca17afec8?auto=format&fit=crop&q=80&w=2000" 
          alt="Kerala Highlands" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-teal-950/60 backdrop-blur-[2px]"></div>
        <div className="relative z-10 text-center space-y-6 px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 mb-4">
              <Compass size={14} className="text-teal-300" />
              <span className="text-white uppercase tracking-widest text-[10px] font-bold">The Quest Catalog</span>
            </div>
            <h1 className="text-6xl text-white font-bold tracking-tight">Recovery Reimagined.</h1>
            <p className="text-teal-50 text-xl max-w-2xl mx-auto opacity-80">
              Browse our curated therapeutic retreats. Each experience is medically synchronized to your personal post-op milestone.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Control Bar */}
      <section className="flex flex-col lg:flex-row gap-6 items-center justify-between bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm sticky top-24 z-40">
        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${filter === cat ? 'bg-teal-900 text-white shadow-lg shadow-teal-900/20' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="h-8 w-px bg-slate-100 hidden lg:block"></div>

          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl">
            {priceRanges.map((range) => (
              <button
                key={range}
                onClick={() => setPriceFilter(range)}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${priceFilter === range ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search experiences..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-teal-500 transition-all font-medium"
            />
          </div>
        </div>
      </section>

      {/* Activity Grid */}
      <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-[450px] bg-slate-100 rounded-[40px] animate-pulse"></div>
          ))
        ) : filteredActivities.length > 0 ? (
          filteredActivities.map((activity) => {
            const isUnlocked = record ? (record.medicalMilestone >= activity.requiredMilestone && record.isClearedForTravel) : false;
            
            return (
              <motion.div
                key={activity.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`group calm-card overflow-hidden h-full flex flex-col transition-all relative ${!isUnlocked && user ? 'opacity-70 grayscale' : 'hover:shadow-2xl hover:-translate-y-2'}`}
              >
                {/* Category Badge */}
                <div className="absolute top-6 left-6 z-20">
                   <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full shadow-sm">
                      <Tag size={12} className="text-teal-600" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-800">{activity.category}</span>
                   </div>
                </div>

                {/* Milestone Lock */}
                {!isUnlocked && user && (
                  <div className="absolute inset-0 z-30 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white p-8 text-center space-y-4">
                    <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                      <Lock size={24} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-lg">Milestone Locked</h4>
                      <p className="text-xs opacity-80">Requires Milestone {activity.requiredMilestone + 1} & Surgeon Approval</p>
                    </div>
                  </div>
                )}

                <div className="h-56 bg-slate-200 relative overflow-hidden">
                  <img 
                    src={activity.imageUrl} 
                    alt={activity.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-b from-transparent to-slate-900/20"></div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-10 scale-[3] group-hover:scale-[1] transition-all duration-1000">
                    {activity.category === 'Wellness' ? <Soup size={48} className="text-white" /> : activity.category === 'Leisure' ? <Waves size={48} className="text-white" /> : <Map size={48} className="text-white" />}
                  </div>
                </div>

                <div className="p-8 flex-1 flex flex-col space-y-6">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-2xl font-bold text-slate-900 leading-tight group-hover:text-teal-700 transition-colors">
                        {activity.name}
                      </h3>
                      <div className="flex items-center gap-1 text-teal-600 font-black">
                        <DollarSign size={14} />
                        <span className="text-sm">{activity.priceRange}</span>
                      </div>
                    </div>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      {activity.description}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-teal-600 border border-slate-100">
                          <Activity size={14} />
                       </div>
                       <div>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Milestone Req</p>
                          <p className="text-xs font-bold text-slate-900">Level {activity.requiredMilestone + 1}</p>
                       </div>
                    </div>
                    
                    <button className={`p-3 rounded-2xl transition-all ${isUnlocked || !user ? 'bg-teal-900 text-white hover:px-8 shadow-lg shadow-teal-900/20' : 'bg-slate-100 text-slate-400'}`}>
                      {isUnlocked || !user ? <ArrowRight size={20} /> : <Unlock size={20} />}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="col-span-full py-20 text-center space-y-4">
             <h3 className="text-2xl font-bold text-slate-400">No quests found matching your criteria.</h3>
             <button onClick={() => {setFilter('All'); setPriceFilter('All'); setSearchTerm('');}} className="text-teal-600 font-bold hover:underline">Reset all filters</button>
          </div>
        )}
      </section>

      {/* Trust Quote */}
      <section className="bg-teal-50/50 p-12 rounded-[40px] border border-teal-100/50 text-center space-y-6">
        <p className="text-2xl font-serif italic text-teal-900">
          "The landscape of Kerala is curated not just for sight, but for systemic recovery. <br/> Your environment is your most potent medicine."
        </p>
        <div className="flex items-center justify-center gap-4">
           <div className="w-12 h-12 rounded-full bg-teal-800 flex items-center justify-center text-white font-bold">CQ</div>
           <div className="text-left">
              <p className="text-slate-900 font-bold text-sm">CureQuest Medical Board</p>
              <p className="text-slate-500 text-xs">JCI Recovery Standards • 2024</p>
           </div>
        </div>
      </section>
    </div>
  );
}
