import React from 'react';
import { Sparkles, Calendar, Coffee, Award, Zap, ShieldCheck } from 'lucide-react';

interface HeroProps {
  onExploreMenu: () => void;
  onBookTable: () => void;
  activeReservationsCount: number;
}

export default function Hero({ onExploreMenu, onBookTable, activeReservationsCount }: HeroProps) {
  // Let's mock a simple floating beans state
  const beans = [
    { id: 1, left: '8%', top: '15%', size: 'w-10 h-10', anim: 'bean-float-slow' },
    { id: 2, left: '78%', top: '22%', size: 'w-12 h-12', anim: 'bean-float-medium' },
    { id: 3, left: '45%', top: '75%', size: 'w-8 h-8', anim: 'bean-float-fast' },
    { id: 4, left: '88%', top: '65%', size: 'w-14 h-14', anim: 'bean-float-slow' },
    { id: 5, left: '12%', top: '60%', size: 'w-11 h-11', anim: 'bean-float-medium' },
  ];

  return (
    <section id="hero" className="relative min-h-[90vh] flex flex-col justify-center overflow-hidden bg-[#F5EFE6] py-12 md:py-20 border-b border-[#3E2723]/10">
      {/* Decorative Interactive Floating Coffee Beans */}
      {beans.map((bean) => (
        <div
          key={bean.id}
          className={`absolute ${bean.anim} ${bean.size} opacity-20 pointer-events-none select-none`}
          style={{ left: bean.left, top: bean.top }}
        >
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
            <path
              d="M50 15C30 15 15 30 15 50C15 70 30 85 50 85C70 85 85 70 85 50C85 30 70 15 50 15ZM50 20C55 20 58 24 57 30C56 38 44 62 43 70C42 76 45 80 50 80C45 80 42 76 43 70C44 62 56 38 57 30C58 24 55 20 50 20Z"
              fill="#3E2723"
            />
          </svg>
        </div>
      ))}

      {/* Hero Content Grid */}
      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left text section */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1.5px] w-12 bg-[#A67C52]"></span>
            <span className="text-[#A67C52] text-xs font-bold uppercase tracking-[0.25em] flex items-center gap-1">
              Est. 2024 <Sparkles className="w-3 h-3 animate-spin" /> Artisanal Roastery
            </span>
          </div>

          <h1 className="font-serif text-6xl sm:text-7xl lg:text-[100px] leading-[0.9] font-bold text-[#3E2723] mb-6 italic tracking-tight">
            Brewed<br />With <span className="text-[#6F4E37] relative">Passion</span>
          </h1>

          <p className="text-lg sm:text-xl max-w-xl text-[#6F4E37] font-serif italic mb-8 leading-relaxed">
            Freshly roasted coffee crafted to perfection. Experience the absolute summit of beans, ethically sourced and roasted in-house.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <button
              onClick={onExploreMenu}
              className="px-8 py-4 bg-[#6F4E37] hover:bg-[#3E2723] text-white rounded-full font-bold uppercase text-xs tracking-widest shadow-xl shadow-[#6F4E37]/20 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-center"
            >
              Explore Menu
            </button>
            <button
              onClick={onBookTable}
              className="px-8 py-4 border border-[#3E2723] hover:bg-[#3E2723] hover:text-[#F5EFE6] rounded-full font-bold uppercase text-xs tracking-widest transition-all duration-300 text-[#3E2723] text-center cursor-pointer"
            >
              Book a Table
            </button>
          </div>

          {/* Luxury Quality Bento Boxes */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/50 backdrop-blur-md p-4 rounded-2xl border border-[#3E2723]/10 hover:border-[#A67C52]/30 transition-all group shadow-sm">
              <Award className="w-6 h-6 text-[#A67C52] mb-1.5 transition-transform group-hover:scale-110 duration-300" />
              <div className="text-[#A67C52] font-serif text-2xl font-bold">100%</div>
              <div className="text-[9px] uppercase font-bold tracking-wider opacity-60 text-[#3E2723]">Arabica Beans</div>
            </div>
            <div className="bg-white/50 backdrop-blur-md p-4 rounded-2xl border border-[#3E2723]/10 hover:border-[#A67C52]/30 transition-all group shadow-sm">
              <Zap className="w-6 h-6 text-[#A67C52] mb-1.5 transition-transform group-hover:scale-110 duration-300" />
              <div className="text-[#A67C52] font-serif text-2xl font-bold">48h</div>
              <div className="text-[9px] uppercase font-bold tracking-wider opacity-60 text-[#3E2723]">Fresh Roast</div>
            </div>
            <div className="bg-white/50 backdrop-blur-md p-4 rounded-2xl border border-[#3E2723]/10 hover:border-[#A67C52]/30 transition-all group shadow-sm">
              <ShieldCheck className="w-6 h-6 text-[#A67C52] mb-1.5 transition-transform group-hover:scale-110 duration-300" />
              <div className="text-[#A67C52] font-serif text-2xl font-bold">Direct</div>
              <div className="text-[9px] uppercase font-bold tracking-wider opacity-60 text-[#3E2723]">Farm Sourcing</div>
            </div>
          </div>
        </div>

        {/* Right showcase section */}
        <div className="lg:col-span-5 flex flex-col gap-6 w-full">
          {/* Cinematographic Main Brew Card */}
          <div className="relative bg-[#3E2723] text-[#F5EFE6] rounded-[40px] p-8 overflow-hidden min-h-[340px] flex flex-col justify-between group shadow-2xl shadow-[#3E2723]/30">
            {/* Soft backdrop radial light */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/5 rounded-full blur-3xl group-hover:bg-[#A67C52]/10 transition-all duration-500"></div>
            
            {/* Cinematic background image overlay */}
            <div className="absolute inset-0 opacity-40 mix-blend-overlay group-hover:scale-105 transition-transform duration-700 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&w=600&q=80')` }}></div>

            <div className="flex justify-between items-start relative z-10">
              <span className="px-3.5 py-1 bg-white/10 rounded-full text-[9px] font-bold uppercase tracking-widest border border-white/20">
                Signature Blend
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-yellow-500">
                <span>★</span> <span>4.9</span>
              </div>
            </div>

            <div className="relative z-10 mt-auto">
              <h3 className="font-serif text-4xl italic mb-2 tracking-tight">Velvet Nitro Stout Cold Brew</h3>
              <p className="text-xs text-white/70 mb-4 font-sans leading-relaxed">
                70% dark Belgian cocoa shavings, double espresso pulled over 24-hour nitrogen cold drip with sweet vanilla cream float.
              </p>
              <div className="flex justify-between items-end border-t border-white/10 pt-4">
                <div>
                  <span className="text-2xl font-serif text-[#F5EFE6] font-bold">$7.00</span>
                  <span className="ml-2 text-[10px] opacity-50 tracking-wider">70 Cal • Premium</span>
                </div>
                <button 
                  onClick={onExploreMenu}
                  className="w-11 h-11 bg-[#F5EFE6] hover:bg-[#A67C52] text-[#3E2723] hover:text-white rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 cursor-pointer shadow-lg hover:rotate-90"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Live Availability Quick Board */}
          <div className="bg-[#3E2723]/95 backdrop-blur-md rounded-[32px] p-6 border border-white/10 text-[#F5EFE6] shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/55 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                Live Table Slots
              </h4>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">Paris Station</span>
            </div>

            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="text-2xl font-serif italic text-[#F5EFE6]">Table for Two?</div>
                <div className="text-[10px] text-[#A67C52] font-semibold mt-1 uppercase tracking-wider">
                  Only 3 tables remaining for tonight
                </div>
              </div>
              <button
                onClick={onBookTable}
                className="w-10 h-10 rounded-full border border-white/20 hover:bg-[#6F4E37] flex items-center justify-center transition-all duration-300 text-white cursor-pointer group"
              >
                <Calendar className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px] border-t border-white/10 pt-3">
              <div className="flex justify-between border-r border-white/10 pr-3">
                <span className="opacity-50">Weekend slots:</span>
                <span className="text-yellow-500 font-bold">Filling Fast</span>
              </div>
              <div className="flex justify-between pl-3">
                <span className="opacity-50">Active bookings:</span>
                <span className="font-bold text-green-400">{activeReservationsCount} Confirmations</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
