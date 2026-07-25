import React, { useState } from 'react';
import { Calendar, User, Phone, Users, Clock, AlignLeft, CheckCircle, ShieldAlert } from 'lucide-react';
import { Reservation } from '../types';

interface ReservationsProps {
  onAddReservation: (resv: Omit<Reservation, 'id' | 'tableNumber' | 'status' | 'createdAt'>) => Promise<Reservation | null>;
}

export default function Reservations({ onAddReservation }: ReservationsProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('2026-07-01');
  const [time, setTime] = useState('11:00 AM');
  const [specialRequests, setSpecialRequests] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successResv, setSuccessResv] = useState<Reservation | null>(null);

  const timeslots = [
    '08:00 AM', '09:30 AM', '11:00 AM', '12:30 PM', '02:00 PM', 
    '04:30 PM', '06:00 PM', '07:30 PM', '09:00 PM'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !date || !time) {
      setErrorMsg('Please supply your name, telephone, and desired date/time.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessResv(null);

    try {
      const result = await onAddReservation({
        name,
        phone,
        guests,
        date,
        time,
        specialRequests: specialRequests || undefined
      });

      if (result) {
        setSuccessResv(result);
        // Reset state
        setName('');
        setPhone('');
        setSpecialRequests('');
      } else {
        setErrorMsg('That specific table slot is currently fully booked. Please select an alternate hour or guest count.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Server error creating booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="reservations" className="py-20 bg-[#F5EFE6] border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block mb-2">
            Table Reservations
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">
            Securing Your Quiet Corner
          </h2>
          <div className="w-16 h-1 bg-[#A67C52] mx-auto mt-4 rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          
          {/* Reservation Instructions / Aesthetic Column */}
          <div className="lg:col-span-5 bg-[#3E2723] text-[#F5EFE6] rounded-[40px] p-8 md:p-10 flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="absolute -top-12 -left-12 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            
            <div className="space-y-6 relative z-10">
              <span className="px-3 py-1 bg-white/10 rounded-full text-[9px] uppercase tracking-widest border border-white/20">
                L'Aroma Ambience
              </span>
              <h3 className="font-serif text-3xl italic tracking-tight leading-tight">
                European Comfort & Velvet Micro-Foams
              </h3>
              <p className="text-xs text-white/70 leading-relaxed font-sans">
                Our café is designed to provide intimate pockets of quietude for remote workers, book lovers, and conversationalists. We hold 8 tables, which are assigned automatically on a live slot checker system based on group sizing.
              </p>
              
              <div className="space-y-3.5 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 bg-[#A67C52] rounded-full"></div>
                  <span>Tables 1-3: Quiet window seats (Max 2 Guests)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 bg-[#A67C52] rounded-full"></div>
                  <span>Tables 4-6: Couch seating near fireplace (Max 4 Guests)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 bg-[#A67C52] rounded-full"></div>
                  <span>Tables 7-8: Boardroom meeting desk (Max 6 Guests)</span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 mt-8 relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] opacity-65 flex justify-between">
              <span>Reserve via Phone:</span>
              <span className="text-[#A67C52]">+33 1 42 68 53 00</span>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7 bg-white rounded-[40px] p-8 md:p-10 border border-[#3E2723]/10 shadow-sm">
            
            {successResv ? (
              <div className="text-center py-8 space-y-6">
                <div className="w-16 h-16 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-3xl font-bold text-[#3E2723]">Reservation Confirmed!</h3>
                  <p className="text-xs text-[#3E2723]/70 font-sans max-w-sm mx-auto">
                    We have successfully assigned you a table. Please save your receipt details.
                  </p>
                </div>

                <div className="bg-[#F5EFE6] rounded-2xl p-6 border border-[#3E2723]/10 text-left max-w-md mx-auto space-y-3 text-xs text-[#3E2723]">
                  <div className="flex justify-between border-b border-[#3E2723]/5 pb-2">
                    <span className="opacity-60">Customer Name:</span>
                    <strong className="uppercase">{successResv.name}</strong>
                  </div>
                  <div className="flex justify-between border-b border-[#3E2723]/5 pb-2">
                    <span className="opacity-60">Reserved Table:</span>
                    <strong className="text-sm text-[#6F4E37]">Table #{successResv.tableNumber} (Preferred size)</strong>
                  </div>
                  <div className="flex justify-between border-b border-[#3E2723]/5 pb-2">
                    <span className="opacity-60">Date / Time Slot:</span>
                    <strong>{successResv.date} @ {successResv.time}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">Guest Count:</span>
                    <strong>{successResv.guests} Persons</strong>
                  </div>
                </div>

                <button
                  onClick={() => setSuccessResv(null)}
                  className="px-6 py-2.5 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Create another booking
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <h3 className="font-serif text-2xl font-bold text-[#3E2723] mb-4">Book Your Table Instantly</h3>
                
                {errorMsg && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
                    <ShieldAlert className="w-4.5 h-4.5 text-red-600" /> {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A67C52] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jean Dupont"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A67C52] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" /> Contact Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +33 6 1234 5678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Guests */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A67C52] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" /> Guests Count
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(parseInt(e.target.value))}
                      className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5"
                    >
                      <option value="1">1 Person</option>
                      <option value="2">2 Persons (Recommended)</option>
                      <option value="3">3 Persons</option>
                      <option value="4">4 Persons</option>
                      <option value="5">5 Persons</option>
                      <option value="6">6 Persons (Max Boardroom)</option>
                    </select>
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A67C52] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Booking Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5"
                    />
                  </div>
                </div>

                {/* Time Slot Picker */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#A67C52] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Select Hour Slot
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {timeslots.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTime(t)}
                        className={`px-3.5 py-2.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                          time === t
                          ? 'bg-[#3E2723] text-white border-[#3E2723] shadow-md'
                          : 'bg-[#F5EFE6]/30 hover:bg-[#6F4E37]/10 text-[#3E2723]/80 border border-[#3E2723]/10'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Special Requests */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A67C52] flex items-center gap-1.5">
                    <AlignLeft className="w-3.5 h-3.5" /> Special Dietary Requests
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Window preferred, vegan milk options required, celebrating anniversary..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Verifying table availability...' : 'Submit Instant Reservation'}
                </button>
              </form>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}
