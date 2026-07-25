import React, { useState } from 'react';
import { BookOpen, Clock, User, X, Sparkles, ChevronRight } from 'lucide-react';
import { Blog } from '../types';

interface BlogsProps {
  blogs: Blog[];
}

export default function Blogs({ blogs }: BlogsProps) {
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  return (
    <section id="blogs" className="py-20 bg-[#F5EFE6] border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block mb-2">
            The Journal & Chronicles
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">
            Artisanal Brewing Education
          </h2>
          <div className="w-16 h-1 bg-[#A67C52] mx-auto mt-4 rounded"></div>
        </div>

        {/* Blogs Row/Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <article
              key={blog.id}
              onClick={() => setSelectedBlog(blog)}
              className="bg-white rounded-[32px] overflow-hidden border border-[#3E2723]/10 hover:border-[#6F4E37]/35 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group"
            >
              {/* Cover Image */}
              <div className="aspect-[16/10] w-full overflow-hidden relative">
                <img 
                  src={blog.image} 
                  alt={blog.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <span className="absolute bottom-4 left-4 bg-[#3E2723] text-[#F5EFE6] px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-bold border border-white/10 shadow">
                  {blog.category}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-[10px] uppercase font-bold text-[#A67C52]">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {blog.readingTime}</span>
                    <span>•</span>
                    <span>{blog.date}</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#3E2723] group-hover:text-[#6F4E37] transition-colors leading-snug">
                    {blog.title}
                  </h3>
                  <p className="text-xs text-[#3E2723]/70 font-sans line-clamp-3 leading-relaxed">
                    {blog.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#3E2723]/5 pt-4">
                  <span className="text-[10px] text-[#3E2723]/60 italic font-medium flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#A67C52]" /> {blog.author.split(',')[0]}
                  </span>
                  <span className="text-xs font-bold text-[#6F4E37] flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    Read Story <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Blog Reading Modal Drawer */}
        {selectedBlog && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-[40px] max-w-2xl w-full overflow-hidden shadow-2xl relative border border-[#3E2723]/20 animate-scale-up">
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedBlog(null)}
                className="absolute top-6 right-6 w-9 h-9 bg-[#F5EFE6] hover:bg-[#3E2723] text-[#3E2723] hover:text-white rounded-full flex items-center justify-center transition-all cursor-pointer z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Cover Banner */}
              <div className="aspect-[21/9] w-full relative">
                <img 
                  src={selectedBlog.image} 
                  alt={selectedBlog.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end p-8">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-yellow-400 font-bold block mb-1">
                      {selectedBlog.category}
                    </span>
                    <h3 className="text-white font-serif text-3xl sm:text-4xl font-bold italic tracking-tight leading-none">
                      {selectedBlog.title}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Article Content */}
              <div className="p-8 space-y-6 max-h-[50vh] overflow-y-auto">
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold uppercase text-[#A67C52] border-b border-[#3E2723]/5 pb-4">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {selectedBlog.readingTime}</span>
                  <span>•</span>
                  <span>Published on {selectedBlog.date}</span>
                  <span>•</span>
                  <span>Written by {selectedBlog.author}</span>
                </div>

                <div className="space-y-4 text-sm text-[#3E2723]/85 leading-relaxed font-sans font-light">
                  {selectedBlog.content.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Footer strip */}
              <div className="bg-[#F5EFE6] px-8 py-5 border-t border-[#3E2723]/10 flex justify-between items-center text-xs font-bold uppercase tracking-wider text-[#3E2723]/60">
                <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-[#A67C52]" /> L'Aroma Specialty Library</span>
                <button
                  onClick={() => setSelectedBlog(null)}
                  className="px-5 py-2 bg-[#3E2723] text-white rounded-full text-[10px] tracking-widest hover:bg-[#6F4E37] transition-all cursor-pointer"
                >
                  Close Article
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
