import React, { useState } from 'react';
import { Send, CheckCircle2, MessageSquare, Mail, Phone, MapPin, Sparkles } from 'lucide-react';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setSubmitError('Please fill out all required fields.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, subject, message }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitSuccess(true);
        setName('');
        setEmail('');
        setSubject('General Inquiry');
        setMessage('');
      } else {
        setSubmitError(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setSubmitError('Failed to send message. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-[#F5EFE6] border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block mb-2">
            Get In Touch
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">
            Connect With Our Roastery
          </h2>
          <div className="w-16 h-1 bg-[#A67C52] mx-auto mt-4 rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          
          {/* Info Card (Left) */}
          <div className="lg:col-span-5 bg-[#3E2723] text-[#F5EFE6] rounded-[40px] p-8 md:p-10 flex flex-col justify-between shadow-lg relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-[#A67C52]/15 rounded-full blur-2xl"></div>
            
            <div className="space-y-8 relative z-10">
              <div className="space-y-3">
                <span className="px-3 py-1 bg-white/10 rounded-full text-[9px] uppercase tracking-widest border border-white/20">
                  Direct Concierge
                </span>
                <h3 className="font-serif text-3xl italic text-white">How can we assist you?</h3>
                <p className="text-xs text-[#F5EFE6]/75 leading-relaxed">
                  Have inquiries about boutique event hosting, corporate single-origin catering, customized roasts, or franchise opportunities? Reach out, and our concierge team will respond within 12 hours.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[#A67C52]/20 flex items-center justify-center text-[#A67C52]">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-[#A67C52] text-[9px]">Write to Us</h4>
                    <p className="text-sm font-semibold mt-0.5 text-white">concierge@laromareserve.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[#A67C52]/20 flex items-center justify-center text-[#A67C52]">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-[#A67C52] text-[9px]">Call Roastery Desk</h4>
                    <p className="text-sm font-semibold mt-0.5 text-white">+33 1 42 68 53 00</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[#A67C52]/20 flex items-center justify-center text-[#A67C52]">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-[#A67C52] text-[9px]">Main Boutique Location</h4>
                    <p className="text-sm font-semibold mt-0.5 text-white">128 Rue de la Paix, Paris, FR</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 relative z-10 flex items-center gap-2 text-[10px] text-[#A67C52] font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
              <span>SCA Certified Specialty Roasters</span>
            </div>
          </div>

          {/* Contact Form (Right) */}
          <div className="lg:col-span-7 bg-white rounded-[40px] p-8 md:p-10 border border-[#3E2723]/10 shadow-sm flex flex-col justify-center">
            {submitSuccess ? (
              <div className="text-center py-10 space-y-4 animate-scale-up">
                <div className="w-16 h-16 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-serif text-3xl font-bold text-[#3E2723]">Message Dispatched!</h4>
                <p className="text-xs text-[#3E2723]/70 font-sans max-w-sm mx-auto leading-relaxed">
                  Thank you for connecting with L'Aroma Reserve. Your transmission has been received, and our boutique manager will follow up shortly.
                </p>
                <button
                  onClick={() => setSubmitSuccess(false)}
                  className="px-6 py-3 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/75">
                <div>
                  <h4 className="font-serif text-2xl font-bold text-[#3E2723] normal-case">Direct Message Desk</h4>
                  <p className="text-[11px] text-[#3E2723]/60 font-sans mt-0.5 normal-case">Send us feedback, event proposals, or special requests.</p>
                </div>

                {submitError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-700 rounded-xl text-xs font-semibold normal-case">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-[10px] text-[#A67C52] tracking-wider block">Your Name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="e.g. Marie Laurent"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723] focus:ring-1 focus:ring-[#6F4E37] font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-[10px] text-[#A67C52] tracking-wider block">Email Address *</label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="e.g. marie@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723] focus:ring-1 focus:ring-[#6F4E37] lowercase font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="text-[10px] text-[#A67C52] tracking-wider block">Subject of Inquiry</label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723] focus:ring-1 focus:ring-[#6F4E37] font-semibold font-sans cursor-pointer uppercase"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Catering & Events">Boutique Catering & Events</option>
                    <option value="Franchise Opportunity">Franchise Opportunity</option>
                    <option value="Wholesale & Beans">Wholesale Beans Sourcing</option>
                    <option value="Customer Feedback">Customer Feedback</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-[10px] text-[#A67C52] tracking-wider block">Message Body *</label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="Write your message details here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723] focus:ring-1 focus:ring-[#6F4E37] normal-case font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>{isSubmitting ? 'Transmitting Message...' : 'Send Message'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
