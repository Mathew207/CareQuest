import { motion, AnimatePresence } from 'motion/react';
import { Shield, Heart, MapPin, ArrowRight, Gauge, Activity, Waves, Microscope, Cpu, Zap, Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

const keralaImages = [
  "https://images.unsplash.com/photo-1593693397690-362ae966b948?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1544735017-646ca17afec8?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1590050752117-23a9d7cdbd0f?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1533614767277-33e08f5d0269?auto=format&fit=crop&q=80&w=800"
];

const medicalImages = [
  "https://images.unsplash.com/photo-1581578731548-c64695ce6952?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1631217818202-90ef4a95381a?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800"
];

function ImageCarousel({ images, className = "" }: { images: string[], className?: string }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for next, -1 for prev

  const next = () => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % images.length);
  };
  const prev = () => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`relative group overflow-hidden rounded-[32px] ${className}`}>
      <AnimatePresence initial={false} custom={direction}>
        <motion.img
          key={index}
          src={images[index]}
          custom={direction}
          initial={{ opacity: 0, x: direction * 50, scale: 1.05 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: direction * -50, scale: 0.95 }}
          transition={{ 
            duration: 0.6, 
            ease: [0.32, 0.72, 0, 1] 
          }}
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent pointer-events-none"></div>
      
      <div className="absolute inset-x-4 bottom-4 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <div className="flex gap-2">
          {images.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-teal-400' : 'w-2 bg-white/40'}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={(e) => { e.preventDefault(); prev(); }} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button onClick={(e) => { e.preventDefault(); next(); }} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="space-y-32 pb-32">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center overflow-hidden rounded-[40px]">
        <img 
          src="https://images.unsplash.com/photo-1593693397690-362ae966b948?auto=format&fit=crop&q=80&w=2000" 
          alt="Kerala Backwaters Sun" 
          className="absolute inset-0 w-full h-full object-cover scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-linear-to-b from-teal-950/40 via-teal-950/70 to-teal-950/90"></div>
        <div className="relative z-10 max-w-4xl px-12 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1 bg-teal-400/20 backdrop-blur-md rounded-full border border-teal-400/30 mb-4">
              <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse"></span>
              <span className="text-teal-300 uppercase tracking-widest text-[10px] font-bold">The Gold Standard of Health Travel</span>
            </div>
            <h1 className="text-7xl text-white font-bold leading-[1.1] mb-6">
              Precision Healing. <br/>
              <span className="text-teal-400 italic font-serif">Poetic Recovery.</span>
            </h1>
            <p className="text-teal-50 text-xl max-w-xl opacity-90 leading-relaxed font-light">
              Where JCI-accredited surgical excellence meets the soul-stirring serenity of Kerala's backwaters and highlands.
            </p>
            <div className="flex flex-wrap gap-4 pt-8">
              <Link to="/register" className="bg-teal-400 text-teal-950 px-8 py-4 rounded-full font-bold transition-all hover:bg-white hover:scale-105 active:scale-95 flex items-center gap-2">
                Start Your Healing Quest <ArrowRight size={20} />
              </Link>
              <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-full font-bold transition-all hover:bg-white/20">
                Explore Recovery Retreats
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Advanced Medical Facilities Section */}
      <section className="space-y-16">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="flex-1 space-y-12">
            <div className="space-y-4">
              <h2 className="text-5xl font-bold text-slate-900 leading-tight">High-Tech at the <br/> Heart of Care.</h2>
              <p className="text-slate-500 text-lg">Kerala is a global medical hub featuring the most advanced clinical infrastructure in South Asia.</p>
            </div>

            <div className="grid gap-6">
              <div className="flex gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-teal-800 text-white rounded-xl flex items-center justify-center shrink-0">
                  <Microscope size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Robotic Precision</h4>
                  <p className="text-xs text-slate-500 mt-1">Da Vinci Xi systems for 3x faster recovery times.</p>
                </div>
              </div>

              <div className="flex gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-teal-600 text-white rounded-xl flex items-center justify-center shrink-0">
                  <Gauge size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Zero Waiting Time</h4>
                  <p className="text-xs text-slate-500 mt-1">Skip the years of queueing. Your healing begins exactly when you decide.</p>
                </div>
              </div>

              <div className="flex gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-blue-800 text-white rounded-xl flex items-center justify-center shrink-0">
                  <Cpu size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">AI Diagnostics</h4>
                  <p className="text-xs text-slate-500 mt-1">AI-driven predictive care and smart vitals monitoring.</p>
                </div>
              </div>

              <div className="flex gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-amber-600 text-white rounded-xl flex items-center justify-center shrink-0">
                  <Zap size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Flexible Consultation</h4>
                  <p className="text-xs text-slate-500 mt-1">You are in control. Decide your own consultation dates with world-class specialists.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full">
            <ImageCarousel images={medicalImages} className="h-[500px] shadow-2xl" />
          </div>
        </div>
      </section>

      {/* Beauty of Kerala: The Healing Landscape */}
      <section className="relative py-32 -mx-6 px-6 overflow-hidden bg-slate-900 rounded-[60px]">
        <div className="absolute inset-0 opacity-40">
           <img 
            src="https://images.unsplash.com/photo-1544735017-646ca17afec8?auto=format&fit=crop&q=80&w=2000" 
            alt="Munnar Tea Gardens" 
            className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-1000"
            referrerPolicy="no-referrer"
            loading="lazy"
           />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
        
        <div className="relative z-10 grid md:grid-cols-2 gap-20 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-400/10 text-teal-300 rounded-full text-sm font-semibold border border-teal-400/20">
                <Camera size={16} /> Aesthetics of Recovery
              </div>
              <h2 className="text-5xl font-bold text-white leading-tight">Nature's Own <br/> Sanatorium.</h2>
              <p className="text-slate-300 text-xl leading-relaxed">
                In Kerala, your view is your medicine. From the cool mountain mists of Munnar to the golden houseboats of Alleppey, we design your recovery around the most therapeutic landscapes on Earth.
              </p>
              <div className="space-y-4">
                 <div className="flex gap-4 items-center group cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-teal-400 transition-colors">
                      <Waves className="text-white group-hover:text-teal-950" size={20} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold">Backwater Serenity</h4>
                      <p className="text-slate-400 text-sm">Gentle houseboat cruises for post-op mobility.</p>
                    </div>
                 </div>
                 <div className="flex gap-4 items-center group cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-teal-400 transition-colors">
                      <Heart className="text-white group-hover:text-teal-950" size={20} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold">Ayurvedic Rejuvenation</h4>
                      <p className="text-slate-400 text-sm">Traditional oil therapies to speed up tissue healing.</p>
                    </div>
                 </div>
              </div>
            </div>

            <div className="w-full">
               <ImageCarousel images={keralaImages} className="h-[600px] shadow-2xl" />
            </div>
        </div>
      </section>

      {/* Trust Center - Enhanced */}
      <section className="grid lg:grid-cols-2 gap-24 items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-800 rounded-full text-sm font-semibold">
            <Shield size={16} /> JCI & NABH Accredited
          </div>
          <h2 className="text-6xl font-bold text-slate-900 tracking-tighter">A Nursing <br/> Superpower.</h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            While technology provides precision, our nurses provide the soul of healing. Kerala’s legendary healthcare professionals are sought globally for their empathy and clinical rigor. At CureQuest, we keep that power here, for you.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="calm-card p-8 space-y-2 border-l-4 border-teal-600">
              <div className="text-4xl font-bold text-teal-800">98.4%</div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Success Rate</p>
              <p className="text-xs text-slate-500">In complex Orthopedic & Cardiac procedures.</p>
            </div>
            <div className="calm-card p-8 space-y-2 border-l-4 border-blue-600">
              <div className="text-4xl font-bold text-blue-800">4,000+</div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Certified Nurses</p>
              <p className="text-xs text-slate-500">In our premium recovery network.</p>
            </div>
          </div>
        </div>
        <div className="relative group">
          <div className="absolute inset-0 bg-teal-800 rounded-[40px] translate-x-4 translate-y-4 -z-10 transition-transform group-hover:translate-x-6 group-hover:translate-y-6"></div>
          <img 
            src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=2000" 
            alt="Modern Medical Tech" 
            className="rounded-[40px] shadow-2xl h-[600px] w-full object-cover brightness-90 group-hover:brightness-100 transition-all"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
          <div className="absolute top-12 left-12 calm-glass p-6 rounded-2xl max-w-[200px]">
             <div className="flex items-center gap-2 text-teal-800 font-bold mb-2">
                <Activity size={18} /> Tech-Check
             </div>
             <p className="text-[10px] text-slate-500 font-medium">JCI standards monitored 24/7 via AI-Ledger synchronization.</p>
          </div>
        </div>
      </section>

      {/* Comparison Tool - Enhanced Visuals */}
      <section className="bg-teal-950 py-32 rounded-[60px] px-12 text-center space-y-16 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-400/10 rounded-full blur-[120px] -mr-64 -mt-64 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[120px] -ml-64 -mb-64"></div>
        
        <div className="relative z-10 space-y-6">
          <h2 className="text-6xl font-bold text-white tracking-tight">Financial & Physical <br/> Freedom.</h2>
          <p className="text-teal-200 text-xl max-w-2xl mx-auto opacity-80">We eliminate the "Medical Debt" anxiety so your body can focus solely on cellular repair.</p>
        </div>

        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 relative z-10">
          {[
            { procedure: "Knee Replacement", us: "$45,000", kerala: "$4,500", savings: "90%" },
            { procedure: "Heart Bypass", us: "$120,000", kerala: "$6,500", savings: "95%" },
            { procedure: "Full Dental Implant", us: "$25,000", kerala: "$3,000", savings: "88%" },
          ].map((item, i) => (
            <motion.div 
              key={item.procedure}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="bg-white/5 backdrop-blur-md border border-white/10 p-10 rounded-[40px] text-left hover:bg-white/10 transition-colors group"
            >
              <h3 className="text-teal-400 font-bold text-xl mb-8 flex items-center justify-between">
                {item.procedure} <span className="text-[10px] bg-white/20 px-2 py-1 rounded text-white group-hover:bg-teal-400 group-hover:text-teal-950 transition-colors">JCI BUNDLE</span>
              </h3>
              <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <span className="text-white/40 text-xs uppercase font-bold tracking-widest">US/UK Rate</span>
                  <span className="text-white/30 line-through text-lg">{item.us}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-white text-lg font-medium opacity-60">CureQuest</span>
                  <div className="text-right">
                    <span className="text-teal-400 text-4xl font-bold block">{item.kerala}</span>
                    <span className="text-[10px] text-teal-300 font-bold opacity-50 uppercase">Savings Applied</span>
                  </div>
                </div>
              </div>
              <div className="mt-10 bg-teal-400 text-teal-950 p-4 rounded-3xl text-center text-lg font-black tracking-tighter">
                {item.savings} COMPREHENSIVE SAVINGS
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final Call */}
      <section className="text-center py-24 space-y-12">
        <div className="max-w-4xl mx-auto space-y-8">
           <h2 className="text-7xl font-bold text-slate-900 leading-tight">Your Healing Starts with a <span className="text-teal-600 italic">Conversation.</span></h2>
           <p className="text-slate-500 text-xl max-w-2xl mx-auto">Upload your clinical records (AES-256 Encrypted) for a free AI-assisted surgical feasibility assessment by our JCI specialists.</p>
           <div className="flex justify-center gap-6">
             <Link to="/register" className="bg-teal-900 text-white px-10 py-5 rounded-full font-bold text-lg hover:scale-105 transition-all shadow-2xl shadow-teal-900/20">
               Begin Free Assessment
             </Link>
             <button className="bg-white border border-teal-100 text-teal-900 px-10 py-5 rounded-full font-bold text-lg hover:bg-teal-50 transition-all">
               Schedule a Video Consult
             </button>
           </div>
        </div>
      </section>
    </div>
  );
}

