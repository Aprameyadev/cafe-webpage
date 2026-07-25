import React, { useState } from 'react';
import { Leaf, Award, Compass, Heart, ArrowRight } from 'lucide-react';

export default function About() {
  const [activeEstate, setActiveEstate] = useState(0);

  const estates = [
    {
      name: "Sidamo Highlands, Ethiopia",
      altitude: "2,200m ASL",
      profile: "Bergamot, lavender, lemon curd, tea-like clarity.",
      story: "Sourced from a cooperative of 400 micro-lot farmers in the Sidamo valley, practicing organic agro-forestry.",
      image: "https://images.unsplash.com/photo-1527018601619-a508a2be00cd?auto=format&fit=crop&w=600&q=80"
    },
    {
      name: "Araku Valley, India",
      altitude: "1,100m ASL",
      profile: "Dark cherry, maple, hazelnut, medium acidity.",
      story: "Shade-grown under jackfruit and silver oak trees, hand-harvested by local tribal coffee growers.",
      image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80"
    },
    {
      name: "Antigua Estate, Guatemala",
      altitude: "1,600m ASL",
      profile: "Smoke, nutmeg, caramel, dark chocolate, heavy body.",
      story: "Nestled between three volcanoes, the volcanic soil gives these beans their unique spicy, complex aroma.",
      image: "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=600&q=80"
    }
  ];

  return (
    <section id="about" className="py-20 bg-white border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block mb-2">
            The Bean Journey
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">
            Sourced From High-Altitude Estates
          </h2>
          <div className="w-16 h-1 bg-[#A67C52] mx-auto mt-4 rounded"></div>
        </div>

        {/* Narrative / Image grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div className="space-y-6">
            <h3 className="font-serif text-3xl italic text-[#6F4E37]">
              "We believe that a perfect cup begins at the origin, with soil, altitude, and care."
            </h3>
            <p className="text-sm text-[#3E2723]/80 leading-relaxed font-sans">
              L'Aroma Reserve was born from a desire to combine the scientific rigor of contemporary roasting with the comforting warmth of traditional European coffee houses. We work closely with single-estate farms across Ethiopia, India, and Guatemala. 
            </p>
            <p className="text-sm text-[#3E2723]/80 leading-relaxed font-sans">
              Our master roasters treat coffee bean batches with the precise artistry of fine winemakers. Roasted in our vintage Giesen drums for optimal caramelization, we pack our beans in oxygen-shielded valves within 48 hours of brewing.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#F5EFE6] text-[#6F4E37] rounded-lg mt-1">
                  <Leaf className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-[#3E2723] uppercase tracking-wider">100% Organic Sourcing</h4>
                  <p className="text-[11px] text-[#3E2723]/60">Chemical-free, shade-grown ecosystems.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#F5EFE6] text-[#6F4E37] rounded-lg mt-1">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-[#3E2723] uppercase tracking-wider">SCA Rated 85+</h4>
                  <p className="text-[11px] text-[#3E2723]/60">Every micro-lot meets Specialty grade.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            {/* Visual Frame */}
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl relative">
              <img 
                src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80" 
                alt="Roasting Process" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3E2723]/65 to-transparent flex items-end p-6">
                <div className="text-white">
                  <span className="text-[10px] uppercase tracking-widest text-[#F5EFE6]/80 font-bold block mb-1">In-House Roastery</span>
                  <p className="font-serif italic text-lg font-semibold">The Giesen W15 Drum Roaster at L'Aroma Reserve</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Estates Tabs */}
        <div className="bg-[#F5EFE6] rounded-[32px] p-8 md:p-10 border border-[#3E2723]/10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#A67C52]">Interactive Micro-Lot Showcase</span>
              <h3 className="font-serif text-2xl font-bold text-[#3E2723]">Explore Active Single Origins</h3>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2">
              {estates.map((est, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveEstate(idx)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all ${
                    activeEstate === idx 
                    ? 'bg-[#3E2723] text-white shadow-md' 
                    : 'bg-white hover:bg-[#6F4E37]/10 text-[#3E2723] border border-[#3E2723]/10'
                  }`}
                >
                  {est.name.split(',')[1]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 aspect-square rounded-2xl overflow-hidden shadow-md">
              <img 
                src={estates[activeEstate].image} 
                alt={estates[activeEstate].name} 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs bg-[#A67C52] text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                  {estates[activeEstate].altitude}
                </span>
                <span className="font-serif italic text-[#6F4E37] font-semibold">{estates[activeEstate].name}</span>
              </div>
              <h4 className="font-serif text-3xl font-bold text-[#3E2723]">{estates[activeEstate].name.split(',')[0]}</h4>
              <p className="text-sm text-[#3E2723]/80 leading-relaxed font-sans">
                {estates[activeEstate].story}
              </p>
              <div className="border-t border-[#3E2723]/10 pt-4 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#A67C52] block">Flavors Profile:</span>
                  <span className="text-xs font-semibold text-[#3E2723] block mt-1">{estates[activeEstate].profile}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#A67C52] block">Harvest Method:</span>
                  <span className="text-xs font-semibold text-[#3E2723] block mt-1">100% Handpicked Red Cherry</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
