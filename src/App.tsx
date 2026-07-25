import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Trash2, X, Percent, CheckCircle2, AlertCircle, 
  MapPin, Clock, Phone, Mail, Instagram, Facebook, Twitter, Award, ArrowRight, ShieldCheck, 
  Sparkles, SlidersHorizontal, Info, Heart, Truck, Gift, Check, Coffee
} from 'lucide-react';

import { MenuItem, Order, OrderItem, Reservation, Coupon, Review, Blog, Analytics } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import MenuSection from './components/MenuSection';
import LoyaltyCard from './components/LoyaltyCard';
import Reservations from './components/Reservations';
import Reviews from './components/Reviews';
import Blogs from './components/Blogs';
import ContactForm from './components/ContactForm';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Global Data States
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalSales: 0,
    totalOrders: 0,
    totalReservations: 0,
    averageOrderValue: 0,
    salesHistory: [],
    categorySales: []
  });
  const [publicReservationsCount, setPublicReservationsCount] = useState<number>(0);

  // UI Drawer & Modal States
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  
  // Cart & Ordering Engine
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [activeTrackedOrder, setActiveTrackedOrder] = useState<Order | null>(null);
  
  // Checkout Form States
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('pickup');
  const [delAddress, setDelAddress] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  
  // Authentication status matching local storage token
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  // Fetching methods from relative API
  const loadAllData = async () => {
    try {
      const token = localStorage.getItem('la_roma_admin_token');
      const isAdmin = !!token;
      setAdminLoggedIn(isAdmin);

      // 1. Fetch public datasets
      const [resMenu, resBlogs, resReviews, resResvCount] = await Promise.all([
        fetch('/api/menu').then(res => res.json()),
        fetch('/api/blogs').then(res => res.json()),
        fetch('/api/reviews').then(res => res.json()),
        fetch('/api/reservations/count').then(res => res.ok ? res.json() : { count: 0 })
      ]);

      setMenuItems(resMenu);
      setBlogs(resBlogs);
      setReviews(resReviews);
      setPublicReservationsCount(resResvCount.count || 0);

      // 2. Fetch admin-only datasets if logged in
      if (isAdmin) {
        const headers = { 'Authorization': `Bearer ${token}` };
        const [resCoupons, resReservations, resOrders, resAnalytics] = await Promise.all([
          fetch('/api/coupons', { headers }).then(res => res.json()),
          fetch('/api/reservations', { headers }).then(res => res.json()),
          fetch('/api/orders', { headers }).then(res => res.json()),
          fetch('/api/analytics', { headers }).then(res => res.json())
        ]);

        setCoupons(resCoupons);
        setReservations(resReservations);
        setOrders(resOrders);
        setAnalytics(resAnalytics);
      } else {
        // Clear admin states securely
        setCoupons([]);
        setReservations([]);
        setOrders([]);
        setAnalytics({
          totalSales: 0,
          totalOrders: 0,
          totalReservations: 0,
          averageOrderValue: 0,
          salesHistory: [],
          categorySales: []
        });
      }
    } catch (err) {
      console.error("Failed to load L'Aroma relative API datasets", err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Poll for tracking active order status updates
  useEffect(() => {
    if (!activeOrderId) return;
    
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${activeOrderId}`);
        if (res.ok) {
          const updatedOrder: Order = await res.json();
          setActiveTrackedOrder(updatedOrder);
          
          // Refresh list to mirror state
          loadAllData();

          if (updatedOrder.status === 'completed' || updatedOrder.status === 'cancelled') {
            clearInterval(interval);
          }
        }
      } catch (err) {
        console.error("Order polling tracking error", err);
      }
    }, 4000); // Check status every 4 seconds for immediate high-fidelity feedback

    return () => clearInterval(interval);
  }, [activeOrderId]);

  // Global Scroll Helper
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // --- CART MECHANICS ---
  const handleAddToCart = (
    item: MenuItem, 
    customs: { size?: string; milk?: string; sweetness?: string; extraPrice: number }
  ) => {
    const itemInstanceId = `${item.id}-${customs.size || 'std'}-${customs.milk || 'none'}-${customs.sweetness || 'none'}`;
    const itemPrice = parseFloat((item.price + customs.extraPrice).toFixed(2));

    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(it => it.id === itemInstanceId);
      if (existingIdx > -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += 1;
        updated[existingIdx].itemTotal = parseFloat((updated[existingIdx].quantity * itemPrice).toFixed(2));
        return updated;
      } else {
        return [
          ...prevCart,
          {
            id: itemInstanceId,
            menuItem: item,
            quantity: 1,
            selectedSize: customs.size,
            selectedMilk: customs.milk,
            selectedSweetness: customs.sweetness,
            itemTotal: itemPrice
          }
        ];
      }
    });

    // Automatically trigger cart drawer slider feedback
    setCartOpen(true);
  };

  const handleUpdateCartQty = (instanceId: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart.map((it) => {
        if (it.id === instanceId) {
          const newQty = it.quantity + delta;
          if (newQty <= 0) return null;
          const unitPrice = it.itemTotal / it.quantity;
          return {
            ...it,
            quantity: newQty,
            itemTotal: parseFloat((newQty * unitPrice).toFixed(2))
          };
        }
        return it;
      }).filter(Boolean) as OrderItem[];
    });
  };

  const handleRemoveFromCart = (instanceId: string) => {
    setCart((prevCart) => prevCart.filter(it => it.id !== instanceId));
  };

  const cartSubtotal = parseFloat(cart.reduce((sum, item) => sum + item.itemTotal, 0).toFixed(2));
  
  // Coupon Discount Calculation
  const getCouponDiscount = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.minOrder && cartSubtotal < appliedCoupon.minOrder) return 0;

    if (appliedCoupon.discountType === 'percentage') {
      return parseFloat(((appliedCoupon.value / 100) * cartSubtotal).toFixed(2));
    } else {
      return appliedCoupon.value;
    }
  };

  const discountAmount = getCouponDiscount();
  const cartGrandTotal = parseFloat(Math.max(cartSubtotal - discountAmount, 0).toFixed(2));

  // Validate coupon directly via Express endpoint
  const handleValidateCoupon = async () => {
    setCouponError('');
    setCouponSuccess('');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, cartAmount: cartSubtotal })
      });

      if (res.ok) {
        const validated: Coupon = await res.json();
        setAppliedCoupon(validated);
        setCouponSuccess(`Success! Code ${validated.code} applied for discount.`);
      } else {
        const err = await res.json();
        setCouponError(err.error || 'Invalid or inactive promo code.');
        setAppliedCoupon(null);
      }
    } catch (err) {
      setCouponError('Error validating coupon. Try again.');
    }
  };

  // Checkout submission
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone) return;

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: custName,
          email: custEmail,
          phone: custPhone,
          items: cart,
          total: cartSubtotal,
          discount: discountAmount,
          grandTotal: cartGrandTotal,
          type: orderType,
          address: orderType === 'delivery' ? delAddress : undefined,
          couponCode: appliedCoupon?.code
        })
      });

      if (res.ok) {
        const created: Order = await res.json();
        setActiveOrderId(created.id);
        setActiveTrackedOrder(created);
        
        // Empty Cart
        setCart([]);
        setAppliedCoupon(null);
        setCouponCode('');
        
        // Reset forms
        setCustName('');
        setCustPhone('');
        setCustEmail('');
        setDelAddress('');

        // Switch Modals
        setCheckoutOpen(false);
        setTrackingOpen(true);

        // Load new records
        loadAllData();
      }
    } catch (err) {
      console.error("Checkout process crash", err);
    }
  };

  // --- RESERVATION SUBMISSION API BOUND ---
  const handleAddReservation = async (resvData: Omit<Reservation, 'id' | 'tableNumber' | 'status' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resvData)
      });

      if (res.ok) {
        const confirmed: Reservation = await res.json();
        loadAllData();
        return confirmed;
      } else {
        return null;
      }
    } catch (e) {
      console.error("API reservation booking error", e);
      return null;
    }
  };

  // --- REVIEWS SUBMISSION API BOUND ---
  const handleAddReview = async (reviewData: { author: string; rating: number; comment: string }) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData)
      });

      if (res.ok) {
        const saved: Review = await res.json();
        loadAllData();
        return saved;
      } else {
        return null;
      }
    } catch (e) {
      console.error("API reviews creation error", e);
      return null;
    }
  };

  // --- ADMIN PORTAL API PASS-THROUGHS ---
  const handleAddMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch('/api/menu', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(item)
    });
    if (res.ok) {
      const created = await res.json();
      loadAllData();
      return created;
    }
    return null;
  };

  const handleUpdateMenuItem = async (id: string, item: Partial<MenuItem>) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/menu/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(item)
    });
    if (res.ok) {
      const updated = await res.json();
      loadAllData();
      return updated;
    }
    return null;
  };

  const handleDeleteMenuItem = async (id: string) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/menu/${id}`, { 
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (res.ok) {
      loadAllData();
      return true;
    }
    return false;
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      loadAllData();
      return true;
    }
    return false;
  };

  const handleUpdateReservationStatus = async (id: string, status: string) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/reservations/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      loadAllData();
      return true;
    }
    return false;
  };

  const handleApproveReview = async (id: string) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/reviews/${id}/approve`, { 
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (res.ok) {
      loadAllData();
      return true;
    }
    return false;
  };

  const handleDeleteReview = async (id: string) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/reviews/${id}`, { 
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (res.ok) {
      loadAllData();
      return true;
    }
    return false;
  };

  const handleAddCoupon = async (coupon: Coupon) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch('/api/coupons', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(coupon)
    });
    if (res.ok) {
      const created = await res.json();
      loadAllData();
      return created;
    }
    return null;
  };

  const handleToggleCoupon = async (code: string) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch(`/api/coupons/${code}`, { 
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (res.ok) {
      loadAllData();
      return true;
    }
    return false;
  };

  const handleAddBlog = async (blog: Omit<Blog, 'id' | 'date' | 'readingTime'>) => {
    const token = localStorage.getItem('la_roma_admin_token');
    const res = await fetch('/api/blogs', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(blog)
    });
    if (res.ok) {
      const created = await res.json();
      loadAllData();
      return created;
    }
    return null;
  };

  return (
    <div className="bg-[#F5EFE6] min-h-screen text-[#3E2723] flex flex-col justify-between selection:bg-[#6F4E37] selection:text-white antialiased">
      
      {/* 1. Header/Banner Offer */}
      <div className="bg-[#3E2723] text-[#F5EFE6] text-center py-2 text-[10px] tracking-[0.25em] font-bold uppercase border-b border-white/5 flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin" /> 
        <span>Claim 10% off your entire first order with promo code: <strong>RESERVE10</strong></span>
        <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
      </div>

      {/* 2. Navigation */}
      <Navbar 
        cart={cart}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        isAdminLoggedIn={adminLoggedIn}
        onLogoutAdmin={() => {
          localStorage.removeItem('la_roma_admin_token');
          setAdminLoggedIn(false);
          setAdminOpen(false);
        }}
        activeOrderId={activeOrderId}
        onTrackOrder={() => setTrackingOpen(true)}
        scrollToSection={scrollToSection}
      />

      {/* 3. Hero Cinematic Section */}
      <Hero 
        onExploreMenu={() => scrollToSection('menu')}
        onBookTable={() => scrollToSection('reservations')}
        activeReservationsCount={adminLoggedIn ? reservations.length : publicReservationsCount}
      />

      {/* 4. Steam Rising Animated Featured Drinks */}
      <section className="py-16 bg-white overflow-hidden border-b border-[#3E2723]/10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="relative flex justify-center py-10">
            {/* Background Halo */}
            <div className="absolute w-72 h-72 bg-[#A67C52]/10 rounded-full blur-2xl animate-pulse"></div>
            
            {/* Styled Coffee Cup with Actual Rising Steam Particles */}
            <div className="relative w-64 h-64 flex flex-col justify-end items-center relative">
              {/* Floating Steam Particles */}
              <div className="absolute bottom-28 flex justify-center gap-6 w-full z-10 pointer-events-none">
                <div className="w-1.5 h-16 bg-gradient-to-t from-[#A67C52]/35 to-transparent rounded-full steam-particle-1 blur-[1.5px]"></div>
                <div className="w-2 h-20 bg-gradient-to-t from-[#A67C52]/25 to-transparent rounded-full steam-particle-2 blur-[2px]"></div>
                <div className="w-1.5 h-14 bg-gradient-to-t from-[#A67C52]/40 to-transparent rounded-full steam-particle-3 blur-[1px]"></div>
              </div>

              {/* The Cup Visual */}
              <div className="relative w-48 h-32 bg-gradient-to-br from-[#3E2723] to-[#6F4E37] rounded-b-[40px] border-t-[8px] border-white/20 shadow-2xl flex flex-col justify-between p-4 text-center">
                <div className="w-12 h-24 border-[12px] border-l-0 border-[#3E2723] rounded-r-full absolute top-4 -right-10 z-0"></div>
                <span className="font-serif italic text-[#F5EFE6] text-xl font-bold tracking-tighter mt-4 block relative z-10">L'Aroma</span>
                <span className="text-[7px] uppercase tracking-widest text-[#A67C52] block -mt-1 font-bold relative z-10">SCA rated 89+</span>
              </div>
              <div className="w-52 h-3 bg-[#3E2723]/25 rounded-full blur-[2px] mt-4"></div>
            </div>
          </div>

          <div className="space-y-6">
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block">Featured Brewing Craft</span>
            <h3 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">The Lavender Reserve Infusion</h3>
            <p className="text-xs text-[#3E2723]/75 leading-relaxed">
              Experience our gold-medal signature creation. We extract single-origin Sidamo shots directly over premium organic lavender reduction, steamed slow-tempered whole oat milk microfoam, and hand-garnished blue blossoms. Aromatically dense, floral, and deeply caramelized.
            </p>
            
            <div className="flex gap-4 pt-4 border-t border-[#3E2723]/10">
              <div>
                <span className="text-2xl font-serif font-bold">$6.50</span>
                <span className="text-[10px] uppercase text-[#A67C52] tracking-wider block">Standard Cup</span>
              </div>
              <button
                onClick={() => {
                  const lavenderItem = menuItems.find(m => m.id === 'm-3');
                  if (lavenderItem) {
                    handleAddToCart(lavenderItem, { size: 'Standard', milk: 'Oat Milk', sweetness: 'Regular', extraPrice: 0.75 });
                  } else {
                    scrollToSection('menu');
                  }
                }}
                className="px-6 py-3 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md"
              >
                Instant Order This Drink
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 5. Brand Sourcing About Section */}
      <About />

      {/* 6. Active Interactive Menu List */}
      <MenuSection 
        menuItems={menuItems}
        onAddToCart={handleAddToCart}
      />

      {/* 7. Loyalty Stamps Section */}
      <LoyaltyCard />

      {/* 8. Table Bookings Section */}
      <Reservations onAddReservation={handleAddReservation} />

      {/* 9. Reviews Section */}
      <Reviews reviews={reviews} onAddReview={handleAddReview} />

      {/* 10. Journals/Blogs Grid */}
      <Blogs blogs={blogs} />

      {/* 11. Instagram Feed Mockup */}
      <section className="py-16 bg-white border-b border-[#3E2723]/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#A67C52]">Creative Feed</span>
              <h3 className="font-serif text-3xl font-bold text-[#3E2723]">Captured on Instagram</h3>
            </div>
            <a href="https://instagram.com" target="_blank" className="text-xs font-bold uppercase tracking-widest text-[#6F4E37] flex items-center gap-1 hover:underline">
              @laromareserve <Instagram className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=400&q=80",
              "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=400&q=80"
            ].map((img, index) => (
              <div key={index} className="aspect-square rounded-2xl overflow-hidden relative group cursor-pointer border border-[#3E2723]/5">
                <img src={img} alt={`Social Shot ${index}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Instagram className="w-6 h-6" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Connect/Contact Form Section */}
      <ContactForm />

      {/* 13. Location & Interactive Google Map section */}
      <section id="location" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          
          <div className="lg:col-span-4 bg-[#3E2723] text-[#F5EFE6] rounded-[40px] p-8 md:p-10 flex flex-col justify-between shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
            
            <div className="space-y-6 relative z-10">
              <span className="px-3 py-1 bg-white/10 rounded-full text-[9px] uppercase tracking-widest border border-white/20">
                Opening Hours
              </span>
              <h3 className="font-serif text-3xl italic tracking-tight leading-none text-white">L'Aroma Schedule</h3>
              
              <div className="space-y-4 text-xs font-sans">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span>Monday - Friday</span>
                  <span className="font-bold text-[#A67C52]">07:00 AM - 09:00 PM</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span>Saturday</span>
                  <span className="font-bold text-[#A67C52]">08:00 AM - 10:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday</span>
                  <span className="font-bold text-red-300">08:00 AM - 08:00 PM</span>
                </div>
              </div>

              <div className="pt-4 space-y-3.5 text-xs">
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#A67C52] shrink-0" />
                  <span>128 Rue de la Paix, Paris, FR</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#A67C52] shrink-0" />
                  <span>+33 1 42 68 53 00</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#A67C52] shrink-0" />
                  <span>welcome@laromareserve.com</span>
                </div>
              </div>

              {/* Connected Social Media Handles */}
              <div className="pt-6 border-t border-white/10 space-y-2.5">
                <span className="text-[9px] uppercase tracking-wider text-[#A67C52] block font-bold">Follow Our Roastery Journey:</span>
                <div className="flex gap-3">
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 hover:text-[#A67C52] transition-colors flex items-center justify-center border border-white/10" title="Instagram">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 hover:text-[#A67C52] transition-colors flex items-center justify-center border border-white/10" title="Facebook">
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 hover:text-[#A67C52] transition-colors flex items-center justify-center border border-white/10" title="Twitter / X">
                    <Twitter className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            <p className="text-[9px] uppercase tracking-widest font-bold text-[#A67C52] mt-8 relative z-10">
              * Valet parking available on reservations.
            </p>
          </div>

          <div className="lg:col-span-8 rounded-[40px] overflow-hidden shadow-md relative min-h-[400px] border border-[#3E2723]/10 group">
            {/* Interactive Embedded Google Map with warm stylistic filter */}
            <iframe
              title="L'Aroma Reserve Google Map Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.52187747761!2d2.3278!3d48.8688!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66e3ea8640ad7%3A0x6b2979a0cf833890!2sRue%20de%20la%20Paix%2C%2075002%20Paris!5e0!3m2!1sen!2sfr!4v1710000000000!5m2!1sen!2sfr"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[400px] absolute inset-0 transition-all duration-500 saturate-[0.8] contrast-[0.95] brightness-[0.98] group-hover:saturate-100 group-hover:brightness-100"
            ></iframe>
          </div>

        </div>
      </section>

      {/* 13. Footer Strip */}
      <footer className="bg-white border-t border-[#3E2723]/10 py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-xs text-[#3E2723]/80">
          <div className="space-y-4">
            <span className="font-serif italic text-2xl font-bold text-[#3E2723]">L'Aroma Reserve</span>
            <p className="text-[11px] leading-relaxed">
              Award-winning specialty roastery bringing European boutique design paired with Specialty Coffee grade standards to discerning clients.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-[10px] uppercase tracking-wider text-[#A67C52] mb-3">Sourcing Pages</h5>
            <ul className="space-y-2">
              <li><button onClick={() => scrollToSection('menu')} className="hover:underline">Explore Menu</button></li>
              <li><button onClick={() => scrollToSection('about')} className="hover:underline">Single Estates</button></li>
              <li><button onClick={() => scrollToSection('reservations')} className="hover:underline">Book a Seat</button></li>
              <li><button onClick={() => scrollToSection('blogs')} className="hover:underline">Brewing Journal</button></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-[10px] uppercase tracking-wider text-[#A67C52] mb-3">Active Perks</h5>
            <ul className="space-y-2">
              <li><a href="#" className="hover:underline">Stamp Loyalty App</a></li>
              <li><a href="#" className="hover:underline">Corporate Catering</a></li>
              <li><a href="#" className="hover:underline">Gift Cards</a></li>
              <li><a href="#" className="hover:underline">Franchise Program</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h5 className="font-bold text-[10px] uppercase tracking-wider text-[#A67C52]">Join our Newsletter</h5>
            <p className="text-[11px] leading-tight">Subscribe to receive exclusive invitations to coffee cupping events and single-origin launches.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Enter your email" className="px-3.5 py-2.5 bg-[#F5EFE6] text-xs font-semibold rounded-xl w-full text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5" />
              <button className="px-4 py-2.5 bg-[#3E2723] hover:bg-[#6F4E37] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl">Join</button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 border-t border-[#3E2723]/5 pt-6 flex flex-col md:flex-row justify-between items-center text-[10px] font-bold uppercase tracking-widest text-[#3E2723]/55 gap-4">
          <span>© 2026 L'Aroma Reserve Café. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms & Conditions</a>
            <a href="#">SCA Certificate</a>
          </div>
        </div>
      </footer>

      {/* --- CART DRAWER SLIDER SLIDE-OVER --- */}
      {cartOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-end backdrop-blur-xs">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl border-l border-[#3E2723]/10 relative animate-slide-left">
            
            {/* Cart Header */}
            <div className="px-6 py-5 border-b border-[#3E2723]/5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#3E2723]" />
                <h4 className="font-serif text-xl font-bold text-[#3E2723]">Your Cart Basket</h4>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="w-9 h-9 bg-[#F5EFE6] text-[#3E2723] rounded-full flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-20 space-y-3">
                  <Coffee className="w-12 h-12 text-[#A67C52] mx-auto opacity-20" />
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#3E2723]/60">Your cart basket is empty</p>
                  <button
                    onClick={() => { setCartOpen(false); scrollToSection('menu'); }}
                    className="px-5 py-2.5 bg-[#3E2723] text-white text-[10px] font-bold uppercase tracking-widest rounded-full"
                  >
                    Select Beverages
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="bg-[#F5EFE6]/45 p-4 rounded-2xl border border-[#3E2723]/5 flex gap-4 items-center justify-between">
                    <img src={item.menuItem.image} alt={item.menuItem.name} className="w-14 h-14 rounded-xl object-cover border border-[#3E2723]/10" />
                    
                    <div className="flex-1 space-y-0.5 text-xs">
                      <strong className="font-serif text-sm block leading-snug">{item.menuItem.name}</strong>
                      
                      {/* Customizations tags */}
                      <div className="flex flex-wrap gap-1">
                        {item.selectedSize && <span className="bg-white px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide text-[#A67C52] border border-[#3E2723]/5">{item.selectedSize}</span>}
                        {item.selectedMilk && <span className="bg-white px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide text-[#A67C52] border border-[#3E2723]/5">{item.selectedMilk}</span>}
                        {item.selectedSweetness && <span className="bg-white px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide text-[#A67C52] border border-[#3E2723]/5">{item.selectedSweetness}</span>}
                      </div>

                      <span className="text-xs font-bold text-[#6F4E37] block mt-1">${item.itemTotal.toFixed(2)}</span>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2.5 bg-white border border-[#3E2723]/10 px-2 py-1 rounded-lg">
                        <button onClick={() => handleUpdateCartQty(item.id, -1)} className="text-[#3E2723] hover:text-[#A67C52]"><X className="w-3 h-3" /></button>
                        <span className="font-bold text-xs">{item.quantity}</span>
                        <button onClick={() => handleUpdateCartQty(item.id, 1)} className="text-[#3E2723] hover:text-[#A67C52]">+</button>
                      </div>
                      
                      <button
                        onClick={() => handleRemoveFromCart(item.id)}
                        className="text-red-500 hover:text-red-600 p-1"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="p-6 bg-[#F5EFE6] border-t border-[#3E2723]/10 space-y-4">
                
                {/* Coupon input */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase tracking-widest font-bold text-[#A67C52] block">Got a promo coupon code?</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. RESERVE10"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="px-3.5 py-2.5 bg-white text-xs font-semibold rounded-xl w-full text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5 uppercase"
                    />
                    <button
                      onClick={handleValidateCoupon}
                      className="px-4 py-2.5 bg-[#3E2723] text-white hover:bg-[#6F4E37] text-[10px] font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-[10px] text-red-600 font-semibold">{couponError}</p>}
                  {couponSuccess && <p className="text-[10px] text-green-600 font-semibold">{couponSuccess}</p>}
                </div>

                <div className="space-y-2 text-xs border-t border-[#3E2723]/5 pt-3">
                  <div className="flex justify-between">
                    <span className="opacity-75">Basket Subtotal:</span>
                    <strong className="text-sm font-semibold">${cartSubtotal.toFixed(2)}</strong>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-green-600 font-semibold">
                      <span>Discount code ({appliedCoupon.code}):</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-serif font-bold border-t border-[#3E2723]/10 pt-2 text-[#3E2723]">
                    <span>Grand Total:</span>
                    <span className="text-lg">${cartGrandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}
                  className="w-full py-4 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-md transition-all cursor-pointer text-center block"
                >
                  Proceed to Secure Checkout
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* --- CHECKOUT SECURE MODAL --- */}
      {checkoutOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-[40px] max-w-lg w-full overflow-hidden shadow-2xl relative border border-[#3E2723]/25 animate-scale-up">
            
            <button
              onClick={() => setCheckoutOpen(false)}
              className="absolute top-6 right-6 w-9 h-9 bg-[#F5EFE6] text-[#3E2723] rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-8 space-y-6">
              <div className="text-center space-y-1">
                <h4 className="font-serif text-3xl font-bold text-[#3E2723]">Secure Order Checkout</h4>
                <p className="text-[10px] uppercase tracking-widest text-[#A67C52] font-bold">L'Aroma Reserve POS</p>
              </div>

              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/75">
                
                {/* Order Type Toggle */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-[#A67C52] tracking-wider block">Serving Preference:</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOrderType('pickup')}
                      className={`flex-1 py-3 rounded-xl font-bold uppercase tracking-wider text-center transition-all cursor-pointer border ${
                        orderType === 'pickup' 
                        ? 'bg-[#3E2723] text-white border-[#3E2723] shadow-md' 
                        : 'bg-[#F5EFE6]/40 text-[#3E2723]/80 border-[#3E2723]/10'
                      }`}
                    >
                      Boutique Self-Pickup
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`flex-1 py-3 rounded-xl font-bold uppercase tracking-wider text-center transition-all cursor-pointer border ${
                        orderType === 'delivery' 
                        ? 'bg-[#3E2723] text-white border-[#3E2723] shadow-md' 
                        : 'bg-[#F5EFE6]/40 text-[#3E2723]/80 border-[#3E2723]/10'
                      }`}
                    >
                      Premium Home Delivery
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label>Full Name:</label>
                    <input
                      type="text" required placeholder="e.g. Jean"
                      value={custName} onChange={(e) => setCustName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label>Contact Phone:</label>
                    <input
                      type="tel" required placeholder="e.g. +33 6..."
                      value={custPhone} onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label>Email Address (For receipt):</label>
                  <input
                    type="email" required placeholder="e.g. client@example.com"
                    value={custEmail} onChange={(e) => setCustEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723] lowercase"
                  />
                </div>

                {orderType === 'delivery' && (
                  <div className="space-y-1.5 animate-fade-in">
                    <label>Delivery Address:</label>
                    <input
                      type="text" required placeholder="Street address, apartment number, zip code..."
                      value={delAddress} onChange={(e) => setDelAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723]"
                    />
                  </div>
                )}

                {/* Submitting Summary block */}
                <div className="bg-[#F5EFE6] p-4 rounded-2xl border border-[#3E2723]/5 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="opacity-75">Order Total:</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Applied Promo Discount:</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold border-t border-[#3E2723]/5 pt-1.5 mt-1.5">
                    <span>Grand Total:</span>
                    <span className="text-sm text-[#6F4E37]">${cartGrandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-md transition-all cursor-pointer"
                >
                  Pay & Authorize Order
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* --- LIVE ORDER TRACKING PAGE --- */}
      {trackingOpen && activeTrackedOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-[40px] max-w-md w-full overflow-hidden shadow-2xl border border-[#3E2723]/25 p-8 space-y-6 relative animate-scale-up">
            
            <button
              onClick={() => setTrackingOpen(false)}
              className="absolute top-6 right-6 w-9 h-9 bg-[#F5EFE6] text-[#3E2723] rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="font-serif text-3xl font-bold text-[#3E2723]">Live Order Tracker</h4>
              <p className="text-[10px] uppercase tracking-widest text-[#A67C52] font-bold">L'Aroma Reserve preparation</p>
            </div>

            <div className="bg-[#F5EFE6] rounded-2xl p-5 border border-[#3E2723]/5 text-xs text-[#3E2723] space-y-2.5">
              <div className="flex justify-between border-b border-[#3E2723]/5 pb-1.5">
                <span className="opacity-60">Order Reference:</span>
                <strong className="font-mono text-[#6F4E37]">#{activeTrackedOrder.id}</strong>
              </div>
              <div className="flex justify-between border-b border-[#3E2723]/5 pb-1.5">
                <span className="opacity-60">Tracking status:</span>
                <span className="bg-[#3E2723] text-white px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-bold font-mono">
                  {activeTrackedOrder.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-60">Recipient name:</span>
                <span className="font-semibold">{activeTrackedOrder.customerName}</span>
              </div>
            </div>

            {/* Stepper Visualization */}
            <div className="space-y-4 text-xs">
              {[
                { id: 'pending', label: 'Order Received & Paid', desc: 'Authorized via L\'Aroma POS' },
                { id: 'preparing', label: 'Freshly Extracting Brew', desc: 'Baristas pulling reserve shots' },
                { id: 'ready', label: 'Ready for Pickup / En-route', desc: 'Sealed with protective oxygen valves' },
                { id: 'completed', label: 'Cup Completed & Enjoyed', desc: 'SCA Specialty standards met' }
              ].map((step, idx) => {
                const statusIndexMap: { [status: string]: number } = {
                  'pending': 0,
                  'preparing': 1,
                  'ready': 2,
                  'out_for_delivery': 2,
                  'completed': 3,
                  'cancelled': -1
                };
                const activeIdx = statusIndexMap[activeTrackedOrder.status] ?? 0;
                const isCompleted = idx < activeIdx;
                const isActive = idx === activeIdx;

                return (
                  <div key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                        isCompleted 
                        ? 'bg-green-500 border-green-500 text-white'
                        : isActive
                        ? 'bg-[#3E2723] border-[#3E2723] text-[#F5EFE6] animate-pulse'
                        : 'bg-white border-gray-200 text-gray-400'
                      }`}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      {idx < 3 && <div className={`w-0.5 h-8 ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}`}></div>}
                    </div>
                    <div>
                      <h5 className={`font-bold uppercase tracking-wider ${isActive ? 'text-[#3E2723]' : 'text-gray-400'}`}>
                        {step.label}
                      </h5>
                      <p className="text-[11px] text-gray-500">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center pt-2">
              <p className="text-[10px] text-[#A67C52] font-semibold uppercase animate-pulse">
                ★ Status updates automatically as baristas prepare your cup.
              </p>
            </div>

          </div>
        </div>
      )}

      {/* --- ADMINISTRATIVE CONTROL PANEL DRAWER --- */}
      {adminOpen && (
        <AdminPanel
          onClose={() => setAdminOpen(false)}
          menuItems={menuItems}
          orders={orders}
          reservations={reservations}
          coupons={coupons}
          reviews={reviews}
          blogs={blogs}
          analytics={analytics}
          
          onAddMenuItem={handleAddMenuItem}
          onUpdateMenuItem={handleUpdateMenuItem}
          onDeleteMenuItem={handleDeleteMenuItem}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateReservationStatus={handleUpdateReservationStatus}
          onApproveReview={handleApproveReview}
          onDeleteReview={handleDeleteReview}
          onAddCoupon={handleAddCoupon}
          onToggleCoupon={handleToggleCoupon}
          onAddBlog={handleAddBlog}
          onRefreshData={loadAllData}
        />
      )}

    </div>
  );
}
