import React, { useState, useEffect } from 'react';
import { 
  Lock, TrendingUp, DollarSign, Calendar, ShoppingBag, 
  PlusCircle, Edit, Trash2, CheckCircle2, AlertCircle, X, 
  PieChart, Sliders, Check, HelpCircle, FileText, Percent, 
  BookOpen, Plus, Sparkles, RefreshCw
} from 'lucide-react';
import { MenuItem, Order, Reservation, Coupon, Review, Blog, Analytics } from '../types';

interface AdminPanelProps {
  onClose: () => void;
  menuItems: MenuItem[];
  orders: Order[];
  reservations: Reservation[];
  coupons: Coupon[];
  reviews: Review[];
  blogs: Blog[];
  analytics: Analytics;
  
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<MenuItem | null>;
  onUpdateMenuItem: (id: string, item: Partial<MenuItem>) => Promise<MenuItem | null>;
  onDeleteMenuItem: (id: string) => Promise<boolean>;
  onUpdateOrderStatus: (id: string, status: string) => Promise<boolean>;
  onUpdateReservationStatus: (id: string, status: string) => Promise<boolean>;
  onApproveReview: (id: string) => Promise<boolean>;
  onDeleteReview: (id: string) => Promise<boolean>;
  onAddCoupon: (coupon: Coupon) => Promise<Coupon | null>;
  onToggleCoupon: (code: string) => Promise<boolean>;
  onAddBlog: (blog: Omit<Blog, 'id' | 'date' | 'readingTime'>) => Promise<Blog | null>;
  onRefreshData: () => void;
}

export default function AdminPanel({
  onClose,
  menuItems,
  orders,
  reservations,
  coupons,
  reviews,
  blogs,
  analytics,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onUpdateOrderStatus,
  onUpdateReservationStatus,
  onApproveReview,
  onDeleteReview,
  onAddCoupon,
  onToggleCoupon,
  onAddBlog,
  onRefreshData,
}: AdminPanelProps) {
  
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'reservations' | 'menu' | 'reviews' | 'coupons' | 'blogs'>('analytics');

  // Load state from local storage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('la_roma_admin_token');
    if (savedToken) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('la_roma_admin_token', data.token);
        setIsAuthenticated(true);
        setLoginError('');
        onRefreshData();
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Server authentication failed. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('la_roma_admin_token');
    setIsAuthenticated(false);
    onRefreshData();
  };

  // --- ADD MENU ITEM STATE ---
  const [showAddMenuModal, setShowAddMenuModal] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState(5.0);
  const [newItemCalories, setNewItemCalories] = useState(150);
  const [newItemCategory, setNewItemCategory] = useState('Espresso');
  const [newItemImage, setNewItemImage] = useState('');
  const [newItemIsPopular, setNewItemIsPopular] = useState(false);

  const resetMenuItemForm = () => {
    setNewItemName('');
    setNewItemDesc('');
    setNewItemPrice(5.0);
    setNewItemCalories(150);
    setNewItemCategory('Espresso');
    setNewItemImage('https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80');
    setNewItemIsPopular(false);
    setEditingMenuItem(null);
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const itemData = {
      name: newItemName,
      description: newItemDesc,
      price: newItemPrice,
      calories: newItemCalories,
      category: newItemCategory,
      image: newItemImage,
      isPopular: newItemIsPopular,
      isAvailable: true
    };

    if (editingMenuItem) {
      const res = await onUpdateMenuItem(editingMenuItem.id, itemData);
      if (res) resetMenuItemForm();
    } else {
      const res = await onAddMenuItem(itemData);
      if (res) resetMenuItemForm();
    }
    setShowAddMenuModal(false);
  };

  const startEditMenuItem = (item: MenuItem) => {
    setEditingMenuItem(item);
    setNewItemName(item.name);
    setNewItemDesc(item.description);
    setNewItemPrice(item.price);
    setNewItemCalories(item.calories);
    setNewItemCategory(item.category);
    setNewItemImage(item.image);
    setNewItemIsPopular(item.isPopular);
    setShowAddMenuModal(true);
  };

  // --- ADD COUPON STATE ---
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponVal, setNewCouponVal] = useState(10);
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponMin, setNewCouponMin] = useState(15);
  const [newCouponDesc, setNewCouponDesc] = useState('');

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;
    const res = await onAddCoupon({
      code: newCouponCode.toUpperCase(),
      discountType: newCouponType,
      value: newCouponVal,
      minOrder: newCouponMin,
      description: newCouponDesc,
      isActive: true
    });
    if (res) {
      setNewCouponCode('');
      setNewCouponDesc('');
      setNewCouponVal(10);
      setNewCouponMin(15);
    }
  };

  // --- ADD BLOG STATE ---
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogContent, setNewBlogContent] = useState('');
  const [newBlogCat, setNewBlogCat] = useState('Brewing Guide');
  const [newBlogAuthor, setNewBlogAuthor] = useState('Elena Rostov, Head Barista');
  const [newBlogImage, setNewBlogImage] = useState('');

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlogTitle || !newBlogContent) return;
    const res = await onAddBlog({
      title: newBlogTitle,
      excerpt: newBlogExcerpt,
      content: newBlogContent,
      category: newBlogCat,
      author: newBlogAuthor,
      image: newBlogImage || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80'
    });
    if (res) {
      setNewBlogTitle('');
      setNewBlogExcerpt('');
      setNewBlogContent('');
    }
  };

  // --- CUSTOM SVG LINE CHART DRAW CALCULATOR ---
  const renderSVGLineChart = () => {
    const data = analytics.salesHistory || [];
    if (data.length === 0) return null;

    const width = 500;
    const height = 150;
    const padding = 25;

    const maxVal = Math.max(...data.map(d => d.amount), 50);
    const getX = (idx: number) => padding + (idx * (width - 2 * padding) / (data.length - 1));
    const getY = (val: number) => height - padding - (val * (height - 2 * padding) / maxVal);

    // Build path
    let pathD = '';
    let areaD = `M ${getX(0)} ${height - padding} `;

    data.forEach((pt, idx) => {
      const x = getX(idx);
      const y = getY(pt.amount);
      if (idx === 0) {
        pathD = `M ${x} ${y}`;
      } else {
        pathD += ` L ${x} ${y}`;
      }
      areaD += `L ${x} ${y} `;
    });

    areaD += `L ${getX(data.length - 1)} ${height - padding} Z`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Gradients */}
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A67C52" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#A67C52" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#3E2723" strokeOpacity="0.1" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#3E2723" strokeOpacity="0.05" strokeWidth="1" />

        {/* Fill Area */}
        <path d={areaD} fill="url(#chartGrad)" />

        {/* Line */}
        <path d={pathD} fill="none" stroke="#A67C52" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Dots */}
        {data.map((pt, idx) => (
          <circle 
            key={idx} 
            cx={getX(idx)} 
            cy={getY(pt.amount)} 
            r="4" 
            fill="#3E2723" 
            stroke="#FFFFFF" 
            strokeWidth="1.5"
            className="cursor-pointer hover:r-6 hover:fill-[#A67C52] transition-all"
          />
        ))}

        {/* Labels */}
        {data.map((pt, idx) => (
          <g key={idx} className="text-[7px] font-semibold text-[#3E2723]/60 fill-[#3E2723]/60">
            <text x={getX(idx)} y={height - 8} textAnchor="middle">{pt.date}</text>
            <text x={getX(idx)} y={getY(pt.amount) - 8} textAnchor="middle">${Math.round(pt.amount)}</text>
          </g>
        ))}
      </svg>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-md">
        <div className="bg-white rounded-[36px] max-w-sm w-full p-8 border border-[#3E2723]/10 shadow-2xl space-y-6 relative">
          
          <button onClick={onClose} className="absolute top-5 right-5 w-8 h-8 bg-[#F5EFE6] text-[#3E2723] rounded-full flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>

          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-[#3E2723] text-[#F5EFE6] rounded-full flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#3E2723]">Staff Authorization</h3>
            <p className="text-[10px] uppercase tracking-widest text-[#A67C52] font-bold">L'Aroma Reserve Portal</p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-700 text-xs rounded-xl font-semibold text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/70">
            <div className="space-y-1.5">
              <label>Staff Username:</label>
              <input
                type="text"
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl font-sans focus:outline-none focus:ring-1 focus:ring-[#6F4E37] text-xs font-semibold lowercase border-0"
              />
            </div>
            <div className="space-y-1.5">
              <label>Admin Password:</label>
              <input
                type="password"
                placeholder="e.g. reserve2026"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#F5EFE6] rounded-xl font-sans focus:outline-none focus:ring-1 focus:ring-[#6F4E37] text-xs font-semibold border-0"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-[10px] tracking-widest font-bold uppercase transition-colors shadow"
            >
              Authorize Credentials
            </button>
          </form>

          <div className="text-center border-t border-[#3E2723]/5 pt-4">
            <span className="text-[9px] text-[#A67C52] font-semibold">Hint: admin / reserve2026</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#F5EFE6] z-50 overflow-y-auto flex flex-col min-h-screen">
      
      {/* Admin Top Header */}
      <header className="glass-panel border-b border-[#3E2723]/10 px-6 py-4 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#3E2723] rounded-full flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <span className="font-serif italic text-xl font-bold block text-[#3E2723]">Administration Desk</span>
            <span className="text-[8px] uppercase tracking-widest text-[#A67C52] font-bold block">Live Cafe Management Engine</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefreshData}
            className="p-2 bg-white border border-[#3E2723]/10 rounded-full hover:bg-[#6F4E37]/10 text-[#3E2723] transition-colors cursor-pointer flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reload API
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-[9px] uppercase tracking-widest font-bold border border-red-200 hover:bg-red-50 text-red-600 rounded-full transition-colors cursor-pointer"
          >
            De-Authorize
          </button>
          <button
            onClick={onClose}
            className="w-9 h-9 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full flex items-center justify-center cursor-pointer shadow-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Panel Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-white rounded-3xl p-4 border border-[#3E2723]/10 space-y-1 shadow-sm">
            {[
              { id: 'analytics', label: 'Dashboard Stats', icon: TrendingUp },
              { id: 'orders', label: `Orders Tracker (${orders.filter(o=>o.status!=='completed'&&o.status!=='cancelled').length})`, icon: ShoppingBag },
              { id: 'reservations', label: `Table Bookings (${reservations.filter(r=>r.status==='confirmed').length})`, icon: Calendar },
              { id: 'menu', label: `Menu Slices (${menuItems.length})`, icon: Sliders },
              { id: 'reviews', label: `Reviews Desk (${reviews.filter(r=>!r.isApproved).length})`, icon: HelpCircle },
              { id: 'coupons', label: `Coupons & Offers (${coupons.length})`, icon: Percent },
              { id: 'blogs', label: 'Journal Writer', icon: BookOpen },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider text-left transition-all cursor-pointer ${
                  activeTab === tab.id
                  ? 'bg-[#3E2723] text-white shadow-md'
                  : 'hover:bg-[#6F4E37]/10 text-[#3E2723]/80'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Primary View Desk */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* 1. ANALYTICS STATS VIEW */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Cards row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-[#3E2723]/10 shadow-sm">
                  <span className="text-[9px] uppercase tracking-widest text-[#A67C52] font-bold">Total Completed Gross:</span>
                  <div className="text-3xl font-serif font-bold text-[#3E2723] mt-1">${analytics.totalSales.toFixed(2)}</div>
                  <div className="text-[10px] text-green-600 mt-1">★ Real-time active sales</div>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-[#3E2723]/10 shadow-sm">
                  <span className="text-[9px] uppercase tracking-widest text-[#A67C52] font-bold">Total Orders Placed:</span>
                  <div className="text-3xl font-serif font-bold text-[#3E2723] mt-1">{analytics.totalOrders}</div>
                  <div className="text-[10px] text-[#3E2723]/60 mt-1">Includes preparing / out</div>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-[#3E2723]/10 shadow-sm">
                  <span className="text-[9px] uppercase tracking-widest text-[#A67C52] font-bold">Confirmed Bookings:</span>
                  <div className="text-3xl font-serif font-bold text-[#3E2723] mt-1">{analytics.totalReservations}</div>
                  <div className="text-[10px] text-[#3E2723]/60 mt-1">Active assigned tables</div>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-[#3E2723]/10 shadow-sm">
                  <span className="text-[9px] uppercase tracking-widest text-[#A67C52] font-bold">Average Ticket Value:</span>
                  <div className="text-3xl font-serif font-bold text-[#3E2723] mt-1">${analytics.averageOrderValue.toFixed(2)}</div>
                  <div className="text-[10px] text-yellow-600 mt-1">★ Organic checkout basket</div>
                </div>
              </div>

              {/* Charts grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Sales Trends Chart */}
                <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
                  <h4 className="font-serif text-lg font-bold text-[#3E2723]">Revenue Slicing Trend (Last 7 Days)</h4>
                  <div className="h-44 w-full">
                    {renderSVGLineChart()}
                  </div>
                </div>

                {/* Categories Revenue Distribution */}
                <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
                  <h4 className="font-serif text-lg font-bold text-[#3E2723]">Category Revenue Contributions</h4>
                  <div className="space-y-3.5 max-h-[180px] overflow-y-auto pr-1">
                    {analytics.categorySales.map((cat, idx) => {
                      const totalSum = analytics.categorySales.reduce((acc, c) => acc + c.value, 0) || 1;
                      const percentage = Math.round((cat.value / totalSum) * 100);
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-[#3E2723]/80">
                            <span>{cat.name}</span>
                            <span>${cat.value.toFixed(2)} ({percentage}%)</span>
                          </div>
                          <div className="h-2 bg-[#F5EFE6] rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-[#A67C52] rounded-full transition-all duration-1000" 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. ORDERS TRACKER DESK */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
              <h4 className="font-serif text-xl font-bold text-[#3E2723] border-b border-[#3E2723]/5 pb-3 flex justify-between items-center">
                <span>Incoming Orders Tracker</span>
                <span className="text-xs bg-[#F5EFE6] px-3 py-1 rounded text-[#A67C52]">{orders.length} Total orders</span>
              </h4>

              {orders.length === 0 ? (
                <div className="text-center py-12 text-xs font-semibold opacity-60">No checkout orders found.</div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {orders.map((o) => (
                    <div key={o.id} className="bg-[#F5EFE6]/40 p-5 rounded-2xl border border-[#3E2723]/5 space-y-3 text-xs">
                      
                      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#3E2723]/5 pb-2">
                        <div>
                          <strong className="text-sm text-[#3E2723]">Order ID: #{o.id}</strong>
                          <span className="ml-2 px-2 py-0.5 bg-white border border-[#3E2723]/10 rounded text-[10px] uppercase font-bold text-[#A67C52]">
                            {o.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={o.status}
                            onChange={(e) => onUpdateOrderStatus(o.id, e.target.value)}
                            className="bg-white border border-[#3E2723]/10 rounded-xl px-2.5 py-1 text-xs font-semibold uppercase text-[#3E2723]"
                          >
                            <option value="pending">Pending</option>
                            <option value="preparing">Preparing</option>
                            <option value="ready">Ready (Pickup)</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-[#A67C52] block mb-1">Customer Details:</span>
                          <p className="font-semibold">{o.customerName} ({o.phone})</p>
                          <p className="opacity-75">{o.email || 'No email supplied'}</p>
                          {o.address && <p className="opacity-75 text-[11px] bg-white p-2 rounded border border-[#3E2723]/5 mt-1">Address: {o.address}</p>}
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-[#A67C52] block mb-1">Receipt Summary:</span>
                          <div className="space-y-1">
                            {o.items.map((it, index) => (
                              <div key={index} className="flex justify-between text-[11px]">
                                <span className="opacity-80">{it.quantity}x {it.menuItem.name} {it.selectedSize ? `(${it.selectedSize})` : ''}</span>
                                <span className="font-semibold">${it.itemTotal.toFixed(2)}</span>
                              </div>
                            ))}
                            <div className="border-t border-[#3E2723]/5 pt-1.5 mt-1.5 flex justify-between font-bold">
                              <span>Total Paid:</span>
                              <span className="text-sm text-[#6F4E37]">${o.grandTotal.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. RESERVATIONS BOOKINGS */}
          {activeTab === 'reservations' && (
            <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
              <h4 className="font-serif text-xl font-bold text-[#3E2723] border-b border-[#3E2723]/5 pb-3">
                Assigned Table Bookings
              </h4>

              {reservations.length === 0 ? (
                <div className="text-center py-12 text-xs font-semibold opacity-60">No guest bookings registered.</div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                  {reservations.map((r) => (
                    <div key={r.id} className="bg-[#F5EFE6]/40 p-4 rounded-2xl border border-[#3E2723]/5 flex flex-wrap justify-between items-center gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-sm text-[#3E2723]">{r.name}</strong>
                          <span className="bg-[#3E2723] text-white px-2 py-0.5 rounded text-[10px] font-bold">
                            Table #{r.tableNumber}
                          </span>
                        </div>
                        <p className="opacity-75">{r.phone} • {r.guests} Guests</p>
                        <p className="font-semibold text-[#6F4E37]">{r.date} @ {r.time}</p>
                        {r.specialRequests && <p className="text-[11px] italic bg-white p-2 border border-[#3E2723]/5 rounded">Request: {r.specialRequests}</p>}
                      </div>

                      <div className="flex gap-2">
                        {r.status === 'confirmed' ? (
                          <>
                            <button
                              onClick={() => onUpdateReservationStatus(r.id, 'completed')}
                              className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                            >
                              Arrived / Complete
                            </button>
                            <button
                              onClick={() => onUpdateReservationStatus(r.id, 'cancelled')}
                              className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 font-bold rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border ${
                            r.status === 'completed' 
                            ? 'bg-green-100 text-green-700 border-green-200' 
                            : 'bg-red-100 text-red-700 border-red-200'
                          }`}>
                            {r.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. INVENTORY / MENU CRUD */}
          {activeTab === 'menu' && (
            <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-[#3E2723]/5 pb-3">
                <h4 className="font-serif text-xl font-bold text-[#3E2723]">Active Menu Offerings</h4>
                <button
                  onClick={() => { resetMenuItemForm(); setShowAddMenuModal(true); }}
                  className="px-4 py-2 bg-[#3E2723] hover:bg-[#6F4E37] text-white text-[10px] font-bold uppercase tracking-widest rounded-full flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slices / Drink
                </button>
              </div>

              {/* Menu items listing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {menuItems.map((m) => (
                  <div key={m.id} className="bg-[#F5EFE6]/30 p-4 rounded-2xl border border-[#3E2723]/5 flex gap-4 items-center justify-between">
                    <div className="flex gap-3 items-center">
                      <img src={m.image} alt={m.name} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <strong className="text-xs text-[#3E2723] block leading-snug">{m.name}</strong>
                        <span className="text-[10px] text-[#A67C52] font-semibold uppercase tracking-wider">{m.category} • ${m.price.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditMenuItem(m)}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-200 rounded-full text-blue-600 cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteMenuItem(m.id)}
                        className="p-2 bg-white hover:bg-red-50 border border-red-100 rounded-full text-red-600 cursor-pointer"
                        title="Delete Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Modal form overlay */}
              {showAddMenuModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-[32px] p-6 max-w-md w-full border border-[#3E2723]/10 shadow-2xl space-y-4">
                    <h3 className="font-serif text-2xl font-bold text-[#3E2723]">
                      {editingMenuItem ? 'Edit Beverage / Pastry' : 'Create New Menu Item'}
                    </h3>

                    <form onSubmit={handleSaveMenuItem} className="space-y-4 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/70">
                      <div className="space-y-1">
                        <label>Name:</label>
                        <input
                          type="text" required placeholder="e.g. Single Origin Aeropress"
                          value={newItemName} onChange={(e) => setNewItemName(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl font-sans text-xs border-0 text-[#3E2723]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Description:</label>
                        <textarea
                          rows={2} required placeholder="Flavor profiles and details..."
                          value={newItemDesc} onChange={(e) => setNewItemDesc(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl font-sans text-xs border-0 text-[#3E2723]"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label>Price ($):</label>
                          <input
                            type="number" step="0.1" required
                            value={newItemPrice} onChange={(e) => setNewItemPrice(parseFloat(e.target.value))}
                            className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl font-sans text-xs border-0"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Calories:</label>
                          <input
                            type="number" required
                            value={newItemCalories} onChange={(e) => setNewItemCalories(parseInt(e.target.value))}
                            className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl font-sans text-xs border-0"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label>Category:</label>
                          <select
                            value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)}
                            className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                          >
                            <option value="Espresso">Espresso</option>
                            <option value="Cold Brew">Cold Brew</option>
                            <option value="Latte">Latte</option>
                            <option value="Teas">Tea</option>
                            <option value="Sandwiches">Sandwiches</option>
                            <option value="Croissants">Croissants</option>
                            <option value="Cheesecake">Cheesecake</option>
                            <option value="Desserts">Desserts</option>
                          </select>
                        </div>
                        <div className="space-y-1.5 flex items-center pt-5">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="checkbox" checked={newItemIsPopular} onChange={(e) => setNewItemIsPopular(e.target.checked)}
                              className="rounded border-gray-300 text-[#6F4E37]"
                            />
                            <span>Popular Badge</span>
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label>Cover Image URL:</label>
                        <input
                          type="url" required
                          value={newItemImage} onChange={(e) => setNewItemImage(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl font-sans text-xs border-0 text-[#3E2723]"
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button" onClick={() => setShowAddMenuModal(false)}
                          className="flex-1 py-3 border border-[#3E2723]/25 rounded-full text-[10px] tracking-widest font-bold uppercase hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-3 bg-[#3E2723] text-white rounded-full text-[10px] tracking-widest font-bold uppercase hover:bg-[#6F4E37]"
                        >
                          Save Item
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. REVIEWS DESK */}
          {activeTab === 'reviews' && (
            <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
              <h4 className="font-serif text-xl font-bold text-[#3E2723] border-b border-[#3E2723]/5 pb-3">
                Moderate Submitted Reviews
              </h4>

              {reviews.length === 0 ? (
                <div className="text-center py-12 text-xs font-semibold opacity-60">No reviews registered.</div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                  {reviews.map((r) => (
                    <div key={r.id} className="bg-[#F5EFE6]/40 p-4 rounded-2xl border border-[#3E2723]/5 flex flex-wrap justify-between items-center gap-4 text-xs">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-sm">{r.author}</strong>
                          <span className="text-yellow-500">{'★'.repeat(r.rating)}</span>
                        </div>
                        <p className="opacity-80 italic">"{r.comment}"</p>
                        <span className="text-[10px] text-[#A67C52] font-bold block">{r.date}</span>
                      </div>

                      <div className="flex gap-2">
                        {!r.isApproved ? (
                          <button
                            onClick={() => onApproveReview(r.id)}
                            className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                          >
                            Approve Live
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 bg-green-100 text-green-700 font-bold uppercase tracking-wider rounded text-[9px]">Approved</span>
                        )}
                        <button
                          onClick={() => onDeleteReview(r.id)}
                          className="px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-600 font-bold rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. COUPONS ENGINE */}
          {activeTab === 'coupons' && (
            <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Form to Add Coupon */}
                <form onSubmit={handleSaveCoupon} className="md:col-span-5 space-y-4 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/70">
                  <h4 className="font-serif text-lg font-bold text-[#3E2723]">Add New Promo Code</h4>
                  
                  <div className="space-y-1">
                    <label>Promo Code:</label>
                    <input
                      type="text" required placeholder="e.g. COFFEE50"
                      value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label>Type:</label>
                      <select
                        value={newCouponType} onChange={(e) => setNewCouponType(e.target.value as any)}
                        className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed Flat ($)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label>Discount Value:</label>
                      <input
                        type="number" required
                        value={newCouponVal} onChange={(e) => setNewCouponVal(parseInt(e.target.value))}
                        className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label>Minimum Order ($):</label>
                    <input
                      type="number" required
                      value={newCouponMin} onChange={(e) => setNewCouponMin(parseInt(e.target.value))}
                      className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                    />
                  </div>

                  <div className="space-y-1">
                    <label>Offer Description:</label>
                    <input
                      type="text" required placeholder="e.g. Save 20% on order of $30+"
                      value={newCouponDesc} onChange={(e) => setNewCouponDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-[10px] tracking-widest font-bold uppercase transition-colors shadow"
                  >
                    Publish Promo Coupon
                  </button>
                </form>

                {/* List Coupons */}
                <div className="md:col-span-7 space-y-3">
                  <h4 className="font-serif text-lg font-bold text-[#3E2723]">Active System Coupons</h4>
                  
                  <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                    {coupons.map((c) => (
                      <div key={c.code} className="bg-[#F5EFE6]/40 p-4 rounded-2xl border border-[#3E2723]/5 flex justify-between items-center text-xs">
                        <div>
                          <strong className="font-mono text-sm tracking-wider text-[#3E2723]">{c.code}</strong>
                          <p className="opacity-75 font-semibold mt-0.5">{c.description}</p>
                          <span className="text-[10px] text-[#A67C52] font-bold">Min Cart: ${c.minOrder || 0}</span>
                        </div>
                        
                        <button
                          onClick={() => onToggleCoupon(c.code)}
                          className={`px-3 py-1.5 rounded-xl font-bold uppercase tracking-widest text-[9px] border transition-colors cursor-pointer ${
                            c.isActive
                            ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 7. JOURNAL BLOG PUBLISHING */}
          {activeTab === 'blogs' && (
            <div className="bg-white rounded-[32px] p-6 border border-[#3E2723]/10 shadow-sm space-y-6">
              <form onSubmit={handleSaveBlog} className="space-y-4 text-xs font-semibold uppercase tracking-wider text-[#3E2723]/70">
                <h4 className="font-serif text-xl font-bold text-[#3E2723] border-b border-[#3E2723]/5 pb-3">
                  Draft & Publish Specialty Journal Post
                </h4>

                <div className="space-y-1">
                  <label>Article Title:</label>
                  <input
                    type="text" required placeholder="e.g. Master Chemex Brewing"
                    value={newBlogTitle} onChange={(e) => setNewBlogTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723]"
                  />
                </div>

                <div className="space-y-1">
                  <label>Brief Excerpt:</label>
                  <input
                    type="text" required placeholder="A short 1-sentence teaser hook..."
                    value={newBlogExcerpt} onChange={(e) => setNewBlogExcerpt(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0 text-[#3E2723]"
                  />
                </div>

                <div className="space-y-1">
                  <label>Full Content Body:</label>
                  <textarea
                    rows={6} required placeholder="Full brewing instructions, beans geology description..."
                    value={newBlogContent} onChange={(e) => setNewBlogContent(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl font-sans text-xs border-0 text-[#3E2723]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label>Journal Category:</label>
                    <input
                      type="text" placeholder="e.g. Coffee Origins"
                      value={newBlogCat} onChange={(e) => setNewBlogCat(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                    />
                  </div>
                  <div className="space-y-1">
                    <label>Cover Image URL:</label>
                    <input
                      type="url" placeholder="https://unsplash..."
                      value={newBlogImage} onChange={(e) => setNewBlogImage(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F5EFE6] rounded-xl text-xs border-0"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#3E2723] hover:bg-[#6F4E37] text-white rounded-full text-[10px] tracking-widest font-bold uppercase transition-colors shadow"
                >
                  Publish Live Journal
                </button>
              </form>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
