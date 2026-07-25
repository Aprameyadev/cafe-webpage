import React from 'react';
import { ShoppingBag, Coffee, User, LayoutDashboard, Clock } from 'lucide-react';
import { OrderItem } from '../types';

interface NavbarProps {
  cart: OrderItem[];
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  isAdminLoggedIn: boolean;
  onLogoutAdmin: () => void;
  activeOrderId: string | null;
  onTrackOrder: () => void;
  scrollToSection: (id: string) => void;
}

export default function Navbar({
  cart,
  onOpenCart,
  onOpenAdmin,
  isAdminLoggedIn,
  onLogoutAdmin,
  activeOrderId,
  onTrackOrder,
  scrollToSection,
}: NavbarProps) {
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-40 glass-panel shadow-sm px-6 py-4 transition-all duration-300 border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <div 
          onClick={() => scrollToSection('hero')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 bg-[#3E2723] rounded-full flex items-center justify-center transition-transform group-hover:rotate-12 duration-500">
            <Coffee className="w-5 h-5 text-[#F5EFE6]" />
          </div>
          <div>
            <span className="font-serif italic text-2xl tracking-tighter font-bold text-[#3E2723] block">
              L'Aroma Reserve
            </span>
            <span className="text-[9px] uppercase tracking-widest text-[#A67C52] block -mt-1 font-semibold">
              Artisanal Roastery
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex gap-8 text-xs font-semibold uppercase tracking-widest text-[#3E2723]/80">
          <button 
            onClick={() => scrollToSection('menu')} 
            className="hover:text-[#6F4E37] transition-colors cursor-pointer"
          >
            Menu
          </button>
          <button 
            onClick={() => scrollToSection('about')} 
            className="hover:text-[#6F4E37] transition-colors cursor-pointer"
          >
            Our Story
          </button>
          <button 
            onClick={() => scrollToSection('reservations')} 
            className="hover:text-[#6F4E37] transition-colors cursor-pointer"
          >
            Reservations
          </button>
          <button 
            onClick={() => scrollToSection('blogs')} 
            className="hover:text-[#6F4E37] transition-colors cursor-pointer"
          >
            Roastery Blog
          </button>
          <button 
            onClick={() => scrollToSection('reviews')} 
            className="hover:text-[#6F4E37] transition-colors cursor-pointer"
          >
            Reviews
          </button>
          <button 
            onClick={() => scrollToSection('location')} 
            className="hover:text-[#6F4E37] transition-colors cursor-pointer"
          >
            Contact
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          {/* Active Order Tracker Link */}
          {activeOrderId && (
            <button
              onClick={onTrackOrder}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-700 rounded-full text-xs font-semibold uppercase tracking-wider animate-pulse transition-colors"
              title="Track your active order"
            >
              <Clock className="w-3.5 h-3.5 text-green-600" />
              <span>Track Live</span>
            </button>
          )}

          {/* Cart Icon */}
          <button
            onClick={onOpenCart}
            id="cart-btn"
            className="relative p-2.5 bg-white border border-[#3E2723]/10 hover:border-[#6F4E37] hover:text-[#6F4E37] rounded-full transition-all duration-300 cursor-pointer shadow-sm"
          >
            <ShoppingBag className="w-5 h-5 text-[#3E2723]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#6F4E37] text-[#F5EFE6] rounded-full text-[10px] font-bold flex items-center justify-center animate-bounce">
                {cartCount}
              </span>
            )}
          </button>

          {/* Admin Control */}
          {isAdminLoggedIn ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAdmin}
                className="p-2.5 bg-[#3E2723] text-[#F5EFE6] rounded-full hover:bg-[#6F4E37] transition-colors shadow-md"
                title="Admin Dashboard"
              >
                <LayoutDashboard className="w-4 h-4" />
              </button>
              <button
                onClick={onLogoutAdmin}
                className="hidden lg:block text-[10px] uppercase tracking-widest font-bold text-red-600 hover:underline"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAdmin}
              className="p-2.5 bg-white/50 border border-[#3E2723]/10 hover:border-[#3E2723]/40 rounded-full text-[#3E2723] hover:text-[#6F4E37] transition-all cursor-pointer"
              title="Staff Access"
            >
              <User className="w-4 h-4" />
            </button>
          )}

          {/* Mobile Order Now Button */}
          <button
            onClick={() => scrollToSection('menu')}
            className="hidden sm:block px-5 py-2 bg-[#3E2723] hover:bg-[#6F4E37] text-white text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-300 shadow-md"
          >
            Order Online
          </button>
        </div>
      </div>
    </nav>
  );
}
