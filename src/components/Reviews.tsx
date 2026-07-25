import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, MessageSquare, Heart, Check, Plus } from 'lucide-react';
import { Review } from '../types';

interface ReviewsProps {
  reviews: Review[];
  onAddReview: (review: { author: string; rating: number; comment: string }) => Promise<Review | null>;
}

export default function Reviews({ reviews, onAddReview }: ReviewsProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  
  // Submit review states
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const nextReview = () => {
    if (reviews.length === 0) return;
    setActiveIdx((prev) => (prev + 1) % reviews.length);
  };

  const prevReview = () => {
    if (reviews.length === 0) return;
    setActiveIdx((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author || !comment) {
      setErrorMsg('Please supply your name and a short comment.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccess(false);

    try {
      const result = await onAddReview({ author, rating, comment });
      if (result) {
        setSuccess(true);
        setAuthor('');
        setComment('');
        setRating(5);
      } else {
        setErrorMsg('Error posting review. Please try again.');
      }
    } catch (err) {
      setErrorMsg('Error posting review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="reviews" className="py-20 bg-white border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block mb-2">
            Guest Testimonials
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">
            Loved By Coffee Connoisseurs
          </h2>
          <div className="w-16 h-1 bg-[#A67C52] mx-auto mt-4 rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          
          {/* Left Side: Animated Carousel of Approved Reviews */}
          <div className="lg:col-span-7 bg-[#F5EFE6] rounded-[40px] p-8 md:p-12 border border-[#3E2723]/10 relative shadow-inner min-h-[340px] flex flex-col justify-between">
            {reviews.length === 0 ? (
              <div className="text-center py-12 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/55">
                No active reviews loaded.
              </div>
            ) : (
              <>
                <div className="space-y-6">
                  {/* Star row */}
                  <div className="flex gap-1 text-yellow-500">
                    {Array.from({ length: reviews[activeIdx].rating }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                    ))}
                  </div>

                  {/* Comment */}
                  <p className="font-serif text-lg sm:text-2xl text-[#3E2723] italic leading-relaxed">
                    "{reviews[activeIdx].comment}"
                  </p>
                </div>

                {/* Author Card Footer */}
                <div className="flex justify-between items-center border-t border-[#3E2723]/10 pt-6 mt-8">
                  <div className="flex items-center gap-4">
                    {reviews[activeIdx].image ? (
                      <img 
                        src={reviews[activeIdx].image} 
                        alt={reviews[activeIdx].author} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#3E2723] text-[#F5EFE6] font-bold flex items-center justify-center text-sm shadow">
                        {reviews[activeIdx].author[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <strong className="font-serif text-base block text-[#3E2723]">{reviews[activeIdx].author}</strong>
                      <span className="text-[10px] uppercase font-bold text-[#A67C52] tracking-wider">{reviews[activeIdx].date}</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex gap-2.5">
                    <button
                      onClick={prevReview}
                      className="w-10 h-10 rounded-full border border-[#3E2723]/15 hover:border-[#3E2723] text-[#3E2723] flex items-center justify-center cursor-pointer hover:bg-white transition-all"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <button
                      onClick={nextReview}
                      className="w-10 h-10 rounded-full border border-[#3E2723]/15 hover:border-[#3E2723] text-[#3E2723] flex items-center justify-center cursor-pointer hover:bg-white transition-all"
                    >
                      <ChevronRight className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Side: Interactive Submit Review Form */}
          <div className="lg:col-span-5 bg-white rounded-[40px] p-8 border border-[#3E2723]/10 shadow-sm">
            {success ? (
              <div className="text-center py-10 space-y-4">
                <div className="w-14 h-14 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-7 h-7" />
                </div>
                <h4 className="font-serif text-2xl font-bold text-[#3E2723]">Review Submitted!</h4>
                <p className="text-xs text-[#3E2723]/70 font-sans max-w-xs mx-auto">
                  Thank you! Your feedback is routed to our roastery administration for approval. It will reflect on the site shortly.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="px-5 py-2.5 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors"
                >
                  Write another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-5">
                <div>
                  <h4 className="font-serif text-2xl font-bold text-[#3E2723]">Rate L'Aroma Reserve</h4>
                  <p className="text-[11px] text-[#3E2723]/60 font-sans mt-0.5">Your input makes our baristas' day.</p>
                </div>

                {errorMsg && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-700 rounded-xl text-xs font-semibold">
                    {errorMsg}
                  </div>
                )}

                {/* Star rating selector */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#A67C52] block">Select Stars:</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="text-yellow-500 transition-transform hover:scale-125 cursor-pointer"
                      >
                        <Star className={`w-6 h-6 ${rating >= star ? 'fill-yellow-500' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Author Name */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#A67C52] block">Your Name:</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Marcella Vance"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5"
                  />
                </div>

                {/* Comment Text */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#A67C52] block">Your Experience:</span>
                  <textarea
                    rows={3}
                    required
                    placeholder="Share how you liked the nitro drip, table seating space, or our artisanal pastries..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5EFE6]/40 rounded-xl text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Submitting feedback...' : 'Post Guest Feedback'}
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
