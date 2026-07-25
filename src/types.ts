export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  calories: number;
  category: string;
  image: string;
  isPopular?: boolean;
  isAvailable?: boolean;
  customization?: {
    sizes?: { name: string; priceAdjustment: number }[];
    milks?: { name: string; priceAdjustment: number }[];
    sweetness?: string[];
  };
}

export interface OrderItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  selectedSize?: string;
  selectedMilk?: string;
  selectedSweetness?: string;
  itemTotal: number;
}

export interface Order {
  id: string;
  customerName: string;
  email?: string;
  phone: string;
  items: OrderItem[];
  total: number;
  discount: number;
  grandTotal: number;
  status: 'pending' | 'preparing' | 'ready' | 'out_for_delivery' | 'completed' | 'cancelled';
  type: 'pickup' | 'delivery';
  address?: string;
  couponCode?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  createdAt: string;
}

export interface Reservation {
  id: string;
  name: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  specialRequests?: string;
  tableNumber: number;
  status: 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrder?: number;
  description: string;
  isActive: boolean;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  date: string;
  image?: string;
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: string;
  readingTime: string;
  image: string;
}

export interface Analytics {
  totalSales: number;
  totalOrders: number;
  totalReservations: number;
  averageOrderValue: number;
  salesHistory: { date: string; amount: number }[];
  categorySales: { name: string; value: number }[];
}
