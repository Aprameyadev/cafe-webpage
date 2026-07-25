import React, { useState } from 'react';
import { Search, Sliders, SlidersHorizontal, Info, Heart, Coffee, ShieldCheck, Sparkles, X, Plus } from 'lucide-react';
import { MenuItem, OrderItem } from '../types';

interface MenuSectionProps {
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem, customization: { size?: string; milk?: string; sweetness?: string; extraPrice: number }) => void;
}

export default function MenuSection({ menuItems, onAddToCart }: MenuSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showPopularOnly, setShowPopularOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(25);
  const [maxCalories, setMaxCalories] = useState(800);
  
  // Customization Modal State
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMilk, setSelectedMilk] = useState('');
  const [selectedSweetness, setSelectedSweetness] = useState('');

  const categories = [
    'All', 'Espresso', 'Americano', 'Latte', 'Cappuccino', 'Flat White', 'Mocha', 
    'Cold Brew', 'Iced Coffee', 'Hot Chocolate', 'Tea', 'Sandwiches', 'Croissants', 
    'Cheesecake', 'Brownies', 'Cookies', 'Pizza', 'Pasta', 'Burger', 'Breakfast', 'Desserts'
  ];

  // Filters calculation
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesPopular = !showPopularOnly || item.isPopular;
    const matchesPrice = item.price <= maxPrice;
    const matchesCalories = item.calories <= maxCalories;

    return matchesSearch && matchesCategory && matchesPopular && matchesPrice && matchesCalories;
  });

  // Open customization modal
  const handleOpenCustomization = (item: MenuItem) => {
    setCustomizingItem(item);
    // Set default selections
    if (item.customization) {
      setSelectedSize(item.customization.sizes?.[0]?.name || '');
      setSelectedMilk(item.customization.milks?.[0]?.name || '');
      setSelectedSweetness(item.customization.sweetness?.[0] || '');
    } else {
      setSelectedSize('');
      setSelectedMilk('');
      setSelectedSweetness('');
    }
  };

  // Calculate customized final price
  const getCustomizedPrice = () => {
    if (!customizingItem) return 0;
    let basePrice = customizingItem.price;

    if (customizingItem.customization) {
      if (selectedSize && customizingItem.customization.sizes) {
        const sizeObj = customizingItem.customization.sizes.find(s => s.name === selectedSize);
        if (sizeObj) basePrice += sizeObj.priceAdjustment;
      }
      if (selectedMilk && customizingItem.customization.milks) {
        const milkObj = customizingItem.customization.milks.find(m => m.name === selectedMilk);
        if (milkObj) basePrice += milkObj.priceAdjustment;
      }
    }
    return parseFloat(basePrice.toFixed(2));
  };

  // Final Add to Cart
  const handleConfirmAddToCart = () => {
    if (!customizingItem) return;
    
    let extraPrice = 0;
    if (customizingItem.customization) {
      if (selectedSize && customizingItem.customization.sizes) {
        const sizeObj = customizingItem.customization.sizes.find(s => s.name === selectedSize);
        if (sizeObj) extraPrice += sizeObj.priceAdjustment;
      }
      if (selectedMilk && customizingItem.customization.milks) {
        const milkObj = customizingItem.customization.milks.find(m => m.name === selectedMilk);
        if (milkObj) extraPrice += milkObj.priceAdjustment;
      }
    }

    onAddToCart(customizingItem, {
      size: selectedSize || undefined,
      milk: selectedMilk || undefined,
      sweetness: selectedSweetness || undefined,
      extraPrice
    });

    setCustomizingItem(null);
  };

  return (
    <section id="menu" className="py-20 bg-[#F5EFE6] border-b border-[#3E2723]/10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#A67C52] block mb-2">
            The Menu
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#3E2723]">
            Curated Artisanal Offerings
          </h2>
          <p className="text-xs text-[#3E2723]/70 font-sans mt-2">
            Click on any item to customize and add to your orders.
          </p>
          <div className="w-16 h-1 bg-[#A67C52] mx-auto mt-4 rounded"></div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm mb-10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            
            {/* Search */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-[#A67C52] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search single-origin espressos, micro-foams, sourdough croissants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#F5EFE6]/40 rounded-full text-xs font-semibold text-[#3E2723] focus:outline-none focus:ring-1 focus:ring-[#6F4E37] border border-[#3E2723]/5"
              />
            </div>

            {/* Popular Toggle */}
            <div className="md:col-span-3 flex items-center justify-start md:justify-center">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showPopularOnly}
                  onChange={(e) => setShowPopularOnly(e.target.checked)}
                  className="rounded border-gray-300 text-[#6F4E37] focus:ring-[#6F4E37] w-4 h-4"
                />
                <span className="text-xs font-semibold text-[#3E2723]/80 uppercase tracking-wider">
                  Popular Pick Only
                </span>
              </label>
            </div>

            {/* Calories / Pricing Label toggler info */}
            <div className="md:col-span-3 flex gap-4 text-xs font-semibold uppercase text-[#3E2723]/60 items-center justify-end">
              <span className="flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-[#A67C52]" /> Dynamic Customization
              </span>
            </div>

          </div>

          {/* Dynamic Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#3E2723]/5 pt-4 text-xs font-semibold uppercase text-[#3E2723]/70">
            <div>
              <div className="flex justify-between mb-1.5">
                <span>Maximum Price: ${maxPrice.toFixed(2)}</span>
                <span className="text-[10px] text-[#A67C52]">$3 to $25</span>
              </div>
              <input 
                type="range" 
                min="3" 
                max="25" 
                step="0.5"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseFloat(e.target.value))}
                className="w-full accent-[#6F4E37] cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <span>Maximum Energy: {maxCalories} Cal</span>
                <span className="text-[10px] text-[#A67C52]">5 to 800 Cal</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="800" 
                step="20"
                value={maxCalories}
                onChange={(e) => setMaxCalories(parseInt(e.target.value))}
                className="w-full accent-[#6F4E37] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-thin scrollbar-thumb-amber-700">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer ${
                selectedCategory === cat 
                ? 'bg-[#3E2723] text-white shadow-md shadow-[#3E2723]/10 scale-105' 
                : 'bg-white hover:bg-[#6F4E37]/10 text-[#3E2723]/80 border border-[#3E2723]/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[40px] border border-[#3E2723]/10 shadow-sm">
            <Coffee className="w-12 h-12 text-[#A67C52] mx-auto opacity-30 mb-4 animate-bounce" />
            <h3 className="font-serif text-2xl font-bold text-[#3E2723]">No items match filters</h3>
            <p className="text-xs text-[#3E2723]/60 mt-1 max-w-sm mx-auto">Try resetting the maximum price slider or editing the search keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <div 
                key={item.id}
                onClick={() => handleOpenCustomization(item)}
                className="group bg-white rounded-[32px] overflow-hidden border border-[#3E2723]/10 shadow-sm hover:shadow-2xl hover:shadow-[#3E2723]/10 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer relative"
              >
                {/* Popular Badge */}
                {item.isPopular && (
                  <span className="absolute top-4 left-4 z-10 bg-[#3E2723]/90 text-[#F5EFE6] px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-bold border border-white/10 shadow flex items-center gap-1 animate-pulse">
                    <Sparkles className="w-2.5 h-2.5 text-yellow-400" /> Popular Choice
                  </span>
                )}

                {/* Cover Image */}
                <div className="aspect-[4/3] w-full overflow-hidden relative bg-[#F5EFE6]">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3E2723]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                    <span className="text-white text-[10px] font-semibold flex items-center gap-1 uppercase tracking-wider">
                      <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" /> Artisan Choice
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-serif text-lg font-bold text-[#3E2723] group-hover:text-[#6F4E37] transition-colors leading-tight">
                        {item.name}
                      </h3>
                      <span className="text-xs font-semibold text-[#A67C52] tracking-wider whitespace-nowrap bg-[#F5EFE6] px-2 py-0.5 rounded">
                        {item.calories} Cal
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#3E2723]/70 font-sans line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-[#3E2723]/5 pt-3">
                    <div>
                      <span className="text-[9px] text-[#A67C52] font-semibold uppercase tracking-widest block">Price:</span>
                      <span className="text-lg font-bold font-serif text-[#3E2723]">${item.price.toFixed(2)}</span>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenCustomization(item);
                      }}
                      className="w-9 h-9 bg-[#F5EFE6] group-hover:bg-[#3E2723] group-hover:text-white text-[#3E2723] rounded-full flex items-center justify-center transition-all shadow-sm cursor-pointer hover:rotate-90"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Customization Modal */}
        {customizingItem && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[40px] max-w-lg w-full overflow-hidden shadow-2xl relative border border-[#3E2723]/20">
              
              {/* Close */}
              <button
                onClick={() => setCustomizingItem(null)}
                className="absolute top-6 right-6 w-9 h-9 bg-[#F5EFE6] hover:bg-[#3E2723] text-[#3E2723] hover:text-white rounded-full flex items-center justify-center transition-colors cursor-pointer z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Cover */}
              <div className="aspect-[16/9] w-full relative">
                <img 
                  src={customizingItem.image} 
                  alt={customizingItem.name} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-6">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-yellow-400 font-bold block mb-1">
                      {customizingItem.category}
                    </span>
                    <h3 className="text-white font-serif text-3xl font-bold italic tracking-tight">
                      {customizingItem.name}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Customization Selection */}
              <div className="p-6 space-y-6 max-h-[50vh] overflow-y-auto">
                <p className="text-xs text-[#3E2723]/80 leading-relaxed font-sans border-b border-[#3E2723]/5 pb-4">
                  {customizingItem.description}
                </p>

                {/* Custom Options (Sizing, Milks, Sweetness) */}
                {customizingItem.customization ? (
                  <div className="space-y-5 text-xs">
                    
                    {/* Sizes */}
                    {customizingItem.customization.sizes && (
                      <div className="space-y-2">
                        <span className="font-bold text-[#A67C52] uppercase tracking-widest text-[10px]">
                          Select Serving Size:
                        </span>
                        <div className="flex gap-2.5">
                          {customizingItem.customization.sizes.map((s) => (
                            <button
                              key={s.name}
                              onClick={() => setSelectedSize(s.name)}
                              className={`flex-1 py-3 px-3 rounded-2xl font-bold uppercase tracking-wider text-center transition-all cursor-pointer border ${
                                selectedSize === s.name 
                                ? 'bg-[#3E2723] text-white border-[#3E2723] shadow-md' 
                                : 'bg-[#F5EFE6]/40 hover:bg-[#6F4E37]/5 text-[#3E2723]/80 border-[#3E2723]/10'
                              }`}
                            >
                              <span>{s.name}</span>
                              {s.priceAdjustment > 0 && <span className="block text-[9px] opacity-60 mt-0.5">(+${s.priceAdjustment.toFixed(2)})</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Milks */}
                    {customizingItem.customization.milks && (
                      <div className="space-y-2">
                        <span className="font-bold text-[#A67C52] uppercase tracking-widest text-[10px]">
                          Choose Milk Base:
                        </span>
                        <div className="flex gap-2.5 overflow-x-auto pb-1">
                          {customizingItem.customization.milks.map((m) => (
                            <button
                              key={m.name}
                              onClick={() => setSelectedMilk(m.name)}
                              className={`flex-1 py-3 px-3 rounded-2xl font-bold uppercase tracking-wider text-center transition-all cursor-pointer border min-w-[100px] ${
                                selectedMilk === m.name 
                                ? 'bg-[#3E2723] text-white border-[#3E2723] shadow-md' 
                                : 'bg-[#F5EFE6]/40 hover:bg-[#6F4E37]/5 text-[#3E2723]/80 border-[#3E2723]/10'
                              }`}
                            >
                              <span>{m.name}</span>
                              {m.priceAdjustment > 0 && <span className="block text-[9px] opacity-60 mt-0.5">(+${m.priceAdjustment.toFixed(2)})</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sweetness */}
                    {customizingItem.customization.sweetness && (
                      <div className="space-y-2">
                        <span className="font-bold text-[#A67C52] uppercase tracking-widest text-[10px]">
                          Sweetness Control:
                        </span>
                        <div className="flex gap-2">
                          {customizingItem.customization.sweetness.map((sweet) => (
                            <button
                              key={sweet}
                              onClick={() => setSelectedSweetness(sweet)}
                              className={`flex-1 py-3 px-3 rounded-2xl font-bold uppercase tracking-wider text-center transition-all cursor-pointer border ${
                                selectedSweetness === sweet 
                                ? 'bg-[#3E2723] text-white border-[#3E2723] shadow-md' 
                                : 'bg-[#F5EFE6]/40 hover:bg-[#6F4E37]/5 text-[#3E2723]/80 border-[#3E2723]/10'
                              }`}
                            >
                              {sweet}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="py-4 text-center text-xs opacity-60 uppercase font-bold tracking-wider">
                    No custom adjustments required for this item
                  </div>
                )}
              </div>

              {/* Confirm Bottom Bar */}
              <div className="bg-[#F5EFE6] px-6 py-5 flex justify-between items-center border-t border-[#3E2723]/10">
                <div>
                  <span className="text-[10px] text-[#A67C52] font-semibold uppercase tracking-widest block">Customized Price:</span>
                  <span className="text-2xl font-serif font-bold text-[#3E2723]">${getCustomizedPrice().toFixed(2)}</span>
                </div>
                
                <button
                  onClick={handleConfirmAddToCart}
                  className="px-8 py-3.5 bg-[#6F4E37] hover:bg-[#3E2723] text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  Confirm Addition
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
