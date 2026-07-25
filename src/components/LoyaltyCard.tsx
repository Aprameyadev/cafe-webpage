import React, { useState } from 'react';
import { Gift, Coffee, Heart, Check, Sparkles } from 'lucide-react';

export default function LoyaltyCard() {
  const [stamps, setStamps] = useState<boolean[]>([true, true, false, false, false]);
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const toggleStamp = (index: number) => {
    // If we've already claimed, don't allow toggles until reset
    if (rewardClaimed) return;

    const newStamps = [...stamps];
    newStamps[index] = !newStamps[index];
    setStamps(newStamps);
  };

  const activeStampsCount = stamps.filter(Boolean).length;
  const isRewardEligible = activeStampsCount === 5;

  const handleClaimReward = () => {
    setRewardClaimed(true);
  };

  const handleResetCard = () => {
    setStamps([false, false, false, false, false]);
    setRewardClaimed(false);
  };

  return (
    <section className="py-16 bg-white border-b border-[#3E2723]/10">
      <div className="max-w-4xl mx-auto px-6">
        
        <div className="bg-[#3E2723] rounded-[40px] p-8 md:p-12 relative overflow-hidden shadow-2xl text-[#F5EFE6] border border-white/10">
          {/* Backdrop Blur Orbs */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#A67C52]/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#6F4E37]/30 rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            
            {/* Left intro text */}
            <div className="lg:col-span-5 space-y-4">
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block">
                Reserve Club
              </span>
              <h3 className="font-serif text-3xl md:text-4xl italic font-bold text-white tracking-tight leading-tight">
                Your 6th Brew Is On Us
              </h3>
              <p className="text-xs text-white/70 leading-relaxed font-sans">
                Earn coffee stamps on every cup ordered. Click the empty spaces to simulate a real check-in stamp when drinking at L'Aroma Reserve.
              </p>
              
              <div className="pt-2 flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-[#A67C52]">
                <Gift className="w-4 h-4 text-[#A67C52] animate-bounce" /> Unlock: 100% Free Reserve Latte
              </div>
            </div>

            {/* Right Loyalty interactive board */}
            <div className="lg:col-span-7 bg-white/5 rounded-3xl p-6 md:p-8 border border-white/10 flex flex-col items-center">
              
              {/* Stamp row */}
              <div className="flex flex-wrap justify-center gap-3.5 mb-6">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => toggleStamp(idx)}
                    className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer transform hover:scale-110 active:scale-95 shadow-md relative group ${
                      stamps[idx]
                      ? 'bg-[#A67C52] border-[#A67C52] text-[#F5EFE6]'
                      : 'bg-transparent border-white/25 hover:border-white/50 text-white/40'
                    }`}
                    title={`Stamp ${idx + 1}`}
                  >
                    {stamps[idx] ? (
                      <Coffee className="w-6 h-6 text-[#F5EFE6]" />
                    ) : (
                      <span className="text-xs font-bold">{idx + 1}</span>
                    )}

                    {stamps[idx] && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-[8px] border border-white">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </button>
                ))}

                {/* Free Reward Icon */}
                <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 border-dashed transition-all relative ${
                  isRewardEligible && !rewardClaimed
                  ? 'bg-yellow-500 border-yellow-400 text-[#3E2723] animate-pulse scale-105'
                  : rewardClaimed
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'bg-white/5 border-white/20 text-white/30'
                }`}>
                  <Gift className="w-6 h-6" />
                  <span className="absolute -bottom-6 text-[8px] uppercase tracking-widest font-bold">Free Cup</span>
                </div>
              </div>

              {/* Reward Actions Panel */}
              <div className="text-center w-full">
                {rewardClaimed ? (
                  <div className="space-y-3 bg-green-500/10 p-4 rounded-2xl border border-green-500/20 text-green-300">
                    <p className="text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-yellow-400" /> Reward Coupon Unlocked! <Sparkles className="w-4 h-4 text-yellow-400" />
                    </p>
                    <p className="text-[11px] opacity-80 leading-relaxed">
                      Use code <strong className="bg-green-500 text-white px-2 py-0.5 rounded font-mono text-sm tracking-wider">BREW20</strong> at checkout to claim 20% off your active order immediately.
                    </p>
                    <button
                      onClick={handleResetCard}
                      className="text-[9px] uppercase tracking-widest font-bold text-white/60 hover:text-white underline cursor-pointer mt-1"
                    >
                      Reset stamp card
                    </button>
                  </div>
                ) : isRewardEligible ? (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                      Congratulations! Your free cup coupon is ready.
                    </p>
                    <button
                      onClick={handleClaimReward}
                      className="px-6 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-[#3E2723] rounded-full font-bold uppercase text-[10px] tracking-widest transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
                    >
                      Claim Free Cup Reward
                    </button>
                  </div>
                ) : (
                  <p className="text-[10px] uppercase font-bold text-white/50 tracking-widest">
                    Stamps Collected: <span className="text-[#A67C52] text-sm">{activeStampsCount}</span> / 5
                  </p>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
