import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { MenuItem, Order, Reservation, Coupon, Review, Blog, Analytics } from "./src/types";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "data.json");

// Helper to generate a random ID
const uuid = () => Math.random().toString(36).substring(2, 11);

// Default Menu Database
const defaultMenuItems: MenuItem[] = [
  {
    id: "m-1",
    name: "Single Origin Reserve Espresso",
    description: "Intense, complex, and full-bodied single-origin shot with notes of jasmine, peach, and cocoa nibs.",
    price: 4.5,
    calories: 5,
    category: "Espresso",
    image: "https://images.unsplash.com/photo-1510707577719-ee7c14b5133c?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Single Shot", priceAdjustment: 0 }, { name: "Double Shot", priceAdjustment: 1.5 }]
    }
  },
  {
    id: "m-2",
    name: "Reserve Caffe Americano",
    description: "Double shot of our reserve espresso poured over hot water, bringing out subtle notes of citrus and brown sugar.",
    price: 5.0,
    calories: 15,
    category: "Americano",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Grande", priceAdjustment: 0.8 }]
    }
  },
  {
    id: "m-3",
    name: "Lavender Infused Reserve Latte",
    description: "Freshly pulled espresso sweetened with organic lavender syrup, steamed whole milk, and a garnish of dried lavender buds.",
    price: 6.5,
    calories: 190,
    category: "Latte",
    image: "https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&w=600&q=80",
    isPopular: true,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Large", priceAdjustment: 1.0 }],
      milks: [{ name: "Oat Milk", priceAdjustment: 0.75 }, { name: "Almond Milk", priceAdjustment: 0.75 }, { name: "Whole Milk", priceAdjustment: 0 }],
      sweetness: ["Regular", "Less Sweet", "Sugar Free"]
    }
  },
  {
    id: "m-4",
    name: "Classic Shakerato Cappuccino",
    description: "Espresso, ice, and simple syrup shaken vigorously to create a rich froth, topped with steamed milk microfoam.",
    price: 5.8,
    calories: 120,
    category: "Cappuccino",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }],
      milks: [{ name: "Whole Milk", priceAdjustment: 0 }, { name: "Oat Milk", priceAdjustment: 0.75 }]
    }
  },
  {
    id: "m-5",
    name: "Micro-Foam Flat White",
    description: "Ristretto double shot combined with silky micro-foamed whole milk, creating an exquisite velvety layer and intense coffee profile.",
    price: 5.8,
    calories: 130,
    category: "Flat White",
    image: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }],
      milks: [{ name: "Whole Milk", priceAdjustment: 0 }, { name: "Oat Milk", priceAdjustment: 0.75 }]
    }
  },
  {
    id: "m-6",
    name: "Dark Chocolate Forest Mocha",
    description: "Double shot of espresso, Belgian dark chocolate sauce, steamed milk, and a dusting of dark cocoa powder.",
    price: 6.8,
    calories: 290,
    category: "Mocha",
    image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Large", priceAdjustment: 1.0 }],
      milks: [{ name: "Whole Milk", priceAdjustment: 0 }, { name: "Oat Milk", priceAdjustment: 0.75 }],
      sweetness: ["Regular", "Extra Sweet", "Less Sweet"]
    }
  },
  {
    id: "m-7",
    name: "Nitro Cold Brew with Sweet Cream",
    description: "Slow-steeped cold brew infused with nitrogen for a creamy cascade, topped with handmade vanilla sweet cream.",
    price: 7.0,
    calories: 70,
    category: "Cold Brew",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    isPopular: true,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Grande", priceAdjustment: 1.2 }]
    }
  },
  {
    id: "m-8",
    name: "Aesthetic Iced Spanish Latte",
    description: "Chilled espresso combined with condensed milk and whole milk, layered beautifully over artisanal slow-melting ice cubes.",
    price: 6.5,
    calories: 220,
    category: "Iced Coffee",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Grande", priceAdjustment: 1.0 }],
      milks: [{ name: "Whole Milk", priceAdjustment: 0 }, { name: "Oat Milk", priceAdjustment: 0.75 }]
    }
  },
  {
    id: "m-9",
    name: "Belgian Single-Origin Hot Chocolate",
    description: "Rich, creamy hot beverage melted directly from premium 72% Belgian dark chocolate chunks and velvety steamed milk.",
    price: 6.2,
    calories: 320,
    category: "Hot Chocolate",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Large", priceAdjustment: 1.0 }],
      milks: [{ name: "Whole Milk", priceAdjustment: 0 }, { name: "Oat Milk", priceAdjustment: 0.75 }]
    }
  },
  {
    id: "m-10",
    name: "Organic Ceremonial Matcha Latte",
    description: "Pure Japanese ceremonial-grade Uji matcha whisked with water and poured over hot steamed milk of choice.",
    price: 6.8,
    calories: 150,
    category: "Tea",
    image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true,
    customization: {
      sizes: [{ name: "Standard", priceAdjustment: 0 }, { name: "Large", priceAdjustment: 1.0 }],
      milks: [{ name: "Oat Milk", priceAdjustment: 0.75 }, { name: "Almond Milk", priceAdjustment: 0.75 }, { name: "Whole Milk", priceAdjustment: 0 }],
      sweetness: ["Regular", "Sugar Free", "Less Sweet"]
    }
  },
  {
    id: "m-11",
    name: "Smoked Salmon & Avocado Sourdough",
    description: "Toasted house-made sourdough topped with whipped cream cheese, Hass avocado mash, premium smoked salmon, capers, and dill.",
    price: 14.5,
    calories: 450,
    category: "Sandwiches",
    image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80",
    isPopular: true,
    isAvailable: true
  },
  {
    id: "m-12",
    name: "Artisanal Almond Butter Croissant",
    description: "Traditional 81-layer French butter croissant baked fresh, stuffed with decadent sweet frangipane almond cream and toasted almond flakes.",
    price: 5.5,
    calories: 380,
    category: "Croissants",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-13",
    name: "Basque Burnt Cheesecake",
    description: "Crustless premium cheesecake baked at high temperatures to achieve a caramelized, deep brown exterior and ultra-custardy, rich core.",
    price: 8.5,
    calories: 420,
    category: "Cheesecake",
    image: "https://images.unsplash.com/photo-1524351199679-46cddf530c04?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-14",
    name: "Fudgy Sea Salt Espresso Brownie",
    description: "Decadent dark chocolate brownie baked with a splash of our house espresso, featuring a crackly crust and crunchy sea salt crystals.",
    price: 4.8,
    calories: 310,
    category: "Brownies",
    image: "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-15",
    name: "Gourmet Dark Chocolate Chunk Cookie",
    description: "Thick, soft-baked New York style cookie loaded with premium dark chocolate disks, brown butter, and a touch of Maldon salt.",
    price: 3.8,
    calories: 250,
    category: "Cookies",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-16",
    name: "Truffle Mushroom & Wild Rocket Flatbread Pizza",
    description: "Stone-baked artisanal flatbread topped with truffled cream cheese, roasted cremini, shimeji mushrooms, mozzarella, and peppery wild rocket.",
    price: 16.0,
    calories: 680,
    category: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-17",
    name: "Creamy Pesto Genovese Penne",
    description: "Al dente penne pasta tossed in a rich, velvety basil pesto cream sauce, topped with toasted pine nuts and shaved aged Parmigiano-Reggiano.",
    price: 15.0,
    calories: 580,
    category: "Pasta",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-18",
    name: "Signature Reserve Wagyu Sliders",
    description: "Three mini dry-aged Wagyu beef patties on sweet brioche buns, layered with caramelized balsamic onions, white cheddar, and truffle aioli.",
    price: 18.5,
    calories: 750,
    category: "Burger",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    isPopular: true,
    isAvailable: true
  },
  {
    id: "m-19",
    name: "Aesthetic European Breakfast Platter",
    description: "Elegant breakfast board featuring soft-boiled free-range eggs, premium cured ham, handpicked cheeses, fresh avocado slices, berries, and buttered sourdough.",
    price: 16.5,
    calories: 520,
    category: "Breakfast",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80",
    isPopular: false,
    isAvailable: true
  },
  {
    id: "m-20",
    name: "Espresso Infused Artisanal Tiramisu",
    description: "House-made Italian tiramisu with layers of espresso-soaked ladyfingers, whipped mascarpone cream, and dark chocolate shavings.",
    price: 9.0,
    calories: 380,
    category: "Desserts",
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
    isPopular: true,
    isAvailable: true
  }
];

// Default Blogs Database
const defaultBlogs: Blog[] = [
  {
    id: "b-1",
    title: "Perfecting the V60 Pour-Over at Home",
    excerpt: "Learn how water temperature, grind size, and pouring speed define your perfect cup.",
    content: "The V60 is a classic pour-over brewer that produces clean, clear cups that highlight unique coffee flavors. To perfect it, start with 15g of medium-ground coffee and 250g of hot water at 92°C. Wet the paper filter, add the coffee, and pour 40g of water for a 30-second bloom. Slowly pour the remaining water in small circular motions. Aim for a total brew time of 2 minutes and 30 seconds. Perfecting the grind size is key—if it flows too fast, grind finer; if too slow, grind coarser.",
    category: "Brewing Guide",
    author: "Elena Rostov, Head Barista",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    date: "June 24, 2026",
    readingTime: "4 mins read"
  },
  {
    id: "b-2",
    title: "The Rare Journey of Gesha Coffee Beans",
    excerpt: "Discover the legendary Ethiopian wild origin that revolutionized specialty coffee globally.",
    content: "Originating from the forest of Gesha, Ethiopia, and later rising to fame in Panama, Gesha (or Geisha) coffee beans are among the most valued and exclusive in the world. Characterized by an incredibly floral and tea-like cup profile, with aromas of jasmine, lemongrass, and bergamot, Gesha commands record prices at coffee auctions. At L'Aroma Reserve, we source our micro-lots directly from award-winning farms, ensuring every bean retains its intricate, natural flavor chemistry.",
    category: "Coffee Origins",
    author: "Marcus Vance, Master Roaster",
    image: "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=600&q=80",
    date: "June 18, 2026",
    readingTime: "6 mins read"
  },
  {
    id: "b-3",
    title: "Understanding Microfoams & Latte Art",
    excerpt: "A technical walkthrough of frothing chemistry, sweet spots, and elegant leaf patterns.",
    content: "Latte art is more than a decorative touch—it is the direct indicator of perfectly texturized microfoam. When steaming milk, the steam wand introduces air bubbles while denaturing proteins, which coat the bubbles to create stable foam. Aim for a temperature between 60°C and 65°C where milk sugars (lactose) are sweetest. Pour high first to establish a base, then bring the pitcher spout close to the surface and shake gently to create a rosette or heart.",
    category: "Recipes & Science",
    author: "Sora Takahashi, Senior Barista",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    date: "May 29, 2026",
    readingTime: "5 mins read"
  }
];

// Default Reviews Database
const defaultReviews: Review[] = [
  {
    id: "r-1",
    author: "Genevieve Thorne",
    rating: 5,
    comment: "This is easily the most beautiful cafe space I have ever experienced. The Lavender Infused Reserve Latte is a complete masterpiece, perfectly balanced and beautifully aromatic.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    date: "June 28, 2026",
    isApproved: true
  },
  {
    id: "r-2",
    author: "Arthur Pendelton",
    rating: 5,
    comment: "The Nitro Cold Brew has this silky cascade that feels like draft stout. Outstanding attention to detail. Also, the Smoked Salmon Sourdough was outstandingly fresh.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    date: "June 25, 2026",
    isApproved: true
  },
  {
    id: "r-3",
    author: "Clara Zhang",
    rating: 5,
    comment: "Stunning interior design, very cozy and luxury European-inspired vibe. Sourdough pastries are buttery heaven! Extremely professional baristas who love their craft.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    date: "June 22, 2026",
    isApproved: true
  }
];

// Default Coupons
const defaultCoupons: Coupon[] = [
  { code: "RESERVE10", discountType: "percentage", value: 10, minOrder: 10, description: "Get 10% off your entire order", isActive: true },
  { code: "BREW20", discountType: "percentage", value: 20, minOrder: 30, description: "Get 20% off orders over $30", isActive: true },
  { code: "WELCOME50", discountType: "fixed", value: 15, minOrder: 50, description: "Get $15 flat discount for purchases over $50", isActive: true }
];

// Default Reservations
const defaultReservations: Reservation[] = [
  {
    id: "res-1",
    name: "William Bennett",
    phone: "+1 555-0199",
    guests: 2,
    date: "2026-07-01",
    time: "10:00 AM",
    tableNumber: 3,
    specialRequests: "Anniversary lunch, preferred window view.",
    status: "confirmed",
    createdAt: new Date().toISOString()
  }
];

// Default Orders
const defaultOrders: Order[] = [
  {
    id: "ord-8832",
    customerName: "Jane Doe",
    email: "jane@example.com",
    phone: "+1 555-0144",
    items: [
      {
        id: "item-1",
        menuItem: defaultMenuItems[2], // Lavender Latte
        quantity: 2,
        selectedSize: "Standard",
        selectedMilk: "Oat Milk",
        selectedSweetness: "Less Sweet",
        itemTotal: 14.5
      }
    ],
    total: 14.5,
    discount: 1.45,
    grandTotal: 13.05,
    type: "pickup",
    status: "completed",
    paymentStatus: "paid",
    couponCode: "RESERVE10",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: "ord-9121",
    customerName: "Robert Miller",
    email: "robert@example.com",
    phone: "+1 555-0182",
    items: [
      {
        id: "item-2",
        menuItem: defaultMenuItems[10], // Salmon Sandwich
        quantity: 1,
        itemTotal: 14.5
      },
      {
        id: "item-3",
        menuItem: defaultMenuItems[6], // Nitro Brew
        quantity: 1,
        selectedSize: "Standard",
        itemTotal: 7.0
      }
    ],
    total: 21.5,
    discount: 0,
    grandTotal: 21.5,
    type: "delivery",
    address: "742 Evergreen Terrace, Springfield",
    status: "preparing",
    paymentStatus: "paid",
    createdAt: new Date().toISOString()
  }
];

// Database structure
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

interface LocalDB {
  menu: MenuItem[];
  blogs: Blog[];
  reviews: Review[];
  coupons: Coupon[];
  reservations: Reservation[];
  orders: Order[];
  contacts?: ContactMessage[];
}

// Read database from JSON or initialize
function getDB(): LocalDB {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: LocalDB = {
      menu: defaultMenuItems,
      blogs: defaultBlogs,
      reviews: defaultReviews,
      coupons: defaultCoupons,
      reservations: defaultReservations,
      orders: defaultOrders,
      contacts: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), "utf-8");
    return initialDB;
  }
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    const db: LocalDB = JSON.parse(data);
    if (!db.contacts) {
      db.contacts = [];
    }
    return db;
  } catch (err) {
    console.error("Error reading database file, resetting. Error:", err);
    const initialDB: LocalDB = {
      menu: defaultMenuItems,
      blogs: defaultBlogs,
      reviews: defaultReviews,
      coupons: defaultCoupons,
      reservations: defaultReservations,
      orders: defaultOrders,
      contacts: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), "utf-8");
    return initialDB;
  }
}

// Write to database atomically to prevent file corruption
function saveDB(db: LocalDB) {
  try {
    const tempFile = DB_FILE + ".tmp";
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), "utf-8");
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error("Failed to save database atomically:", err);
  }
}

// Rate Limiter memory storage
const ipLimits = new Map<string, { count: number; resetTime: number }>();
function rateLimiter(limit: number, windowMs: number) {
  return (req: Request, res: Response, next: any) => {
    const ip = (req.ip || req.headers["x-forwarded-for"] as string || "unknown").split(",")[0].trim();
    const now = Date.now();
    const limitData = ipLimits.get(ip);

    if (!limitData || now > limitData.resetTime) {
      ipLimits.set(ip, { count: 1, resetTime: now + windowMs });
      next();
    } else {
      limitData.count++;
      if (limitData.count > limit) {
        res.status(429).json({
          error: "Too many requests. Please try again later."
        });
      } else {
        next();
      }
    }
  };
}

// Security Authorization Middleware
function adminAuthMiddleware(req: Request, res: Response, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized. Missing administrator token." });
  }
  const token = authHeader.split(" ")[1];
  if (token !== "mock-jwt-token-la-roma-reserve-admin-2026") {
    return res.status(403).json({ error: "Forbidden. Invalid administrator token." });
  }
  next();
}

// Background order status engine
// Simulate progressive status updates for pending/preparing/ready/out_for_delivery orders
setInterval(() => {
  try {
    const db = getDB();
    let modified = false;
    db.orders = db.orders.map((order) => {
      if (order.status === "pending") {
        order.status = "preparing";
        modified = true;
      } else if (order.status === "preparing") {
        if (order.type === "pickup") {
          order.status = "ready";
        } else {
          order.status = "out_for_delivery";
        }
        modified = true;
      } else if (order.status === "ready" && Math.random() > 0.6) {
        order.status = "completed";
        modified = true;
      } else if (order.status === "out_for_delivery" && Math.random() > 0.6) {
        order.status = "completed";
        modified = true;
      }
      return order;
    });

    if (modified) {
      saveDB(db);
    }
  } catch (e) {
    console.error("Order processing scheduler error", e);
  }
}, 45000); // Check and transition orders every 45 seconds

async function startServer() {
  const app = express();
  app.use(express.json());

  // Security Headers Middleware
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    next();
  });

  // Setup simple JSON database
  getDB();

  // API Routes
  
  // Auth Login (Admin Dashboard Access) - Rate limited
  app.post("/api/auth/login", rateLimiter(10, 60000), (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "reserve2026") {
      res.json({ success: true, token: "mock-jwt-token-la-roma-reserve-admin-2026" });
    } else {
      res.status(401).json({ success: false, error: "Invalid credentials. Hint: admin / reserve2026" });
    }
  });

  // GET Menu
  app.get("/api/menu", (req: Request, res: Response) => {
    const db = getDB();
    res.json(db.menu);
  });

  // POST Menu Item (Admin)
  app.post("/api/menu", adminAuthMiddleware, (req: Request, res: Response) => {
    const newItem: MenuItem = req.body;
    if (!newItem.name || typeof newItem.price !== "number" || newItem.price <= 0) {
      res.status(400).json({ error: "Invalid or missing required fields (name, price)" });
      return;
    }
    const db = getDB();
    newItem.id = "m-" + uuid();
    db.menu.push(newItem);
    saveDB(db);
    res.status(201).json(newItem);
  });

  // PUT Menu Item (Admin)
  app.put("/api/menu/:id", adminAuthMiddleware, (req: Request, res: Response) => {
    const { id } = req.params;
    const updatedFields: Partial<MenuItem> = req.body;
    const db = getDB();
    const index = db.menu.findIndex((m) => m.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Menu item not found" });
      return;
    }
    db.menu[index] = { ...db.menu[index], ...updatedFields };
    saveDB(db);
    res.json(db.menu[index]);
  });

  // DELETE Menu Item (Admin)
  app.delete("/api/menu/:id", adminAuthMiddleware, (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDB();
    const filtered = db.menu.filter((m) => m.id !== id);
    if (filtered.length === db.menu.length) {
      res.status(404).json({ error: "Menu item not found" });
      return;
    }
    db.menu = filtered;
    saveDB(db);
    res.json({ success: true });
  });

  // GET Blogs
  app.get("/api/blogs", (req: Request, res: Response) => {
    const db = getDB();
    res.json(db.blogs);
  });

  // POST Blog (Admin)
  app.post("/api/blogs", adminAuthMiddleware, (req: Request, res: Response) => {
    const newBlog: Blog = req.body;
    if (!newBlog.title || !newBlog.content || typeof newBlog.title !== "string" || typeof newBlog.content !== "string") {
      res.status(400).json({ error: "Valid Title and Content are required." });
      return;
    }
    const db = getDB();
    newBlog.id = "b-" + uuid();
    newBlog.date = new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' });
    newBlog.readingTime = Math.ceil(newBlog.content.split(/\s+/).length / 200) + " mins read";
    db.blogs.push(newBlog);
    saveDB(db);
    res.status(201).json(newBlog);
  });

  // GET Reviews (approved only for general, all for admin)
  app.get("/api/reviews", (req: Request, res: Response) => {
    const db = getDB();
    const showAll = req.query.all === "true";
    if (showAll) {
      res.json(db.reviews);
    } else {
      res.json(db.reviews.filter((r) => r.isApproved));
    }
  });

  // POST Contact Message - Rate limited & Validated
  app.post("/api/contact", rateLimiter(5, 5 * 60 * 1000), (req: Request, res: Response) => {
    const { name, email, subject, message } = req.body;
    if (!name || typeof name !== "string" || name.trim() === "" || name.length > 80) {
      res.status(400).json({ error: "Invalid name (must be 1-80 characters)." });
      return;
    }
    if (!email || typeof email !== "string" || email.length > 100 || !email.includes("@")) {
      res.status(400).json({ error: "Invalid email address (must be valid, max 100 characters)." });
      return;
    }
    if (!subject || typeof subject !== "string" || subject.trim() === "" || subject.length > 100) {
      res.status(400).json({ error: "Invalid subject line (must be 1-100 characters)." });
      return;
    }
    if (!message || typeof message !== "string" || message.trim() === "" || message.length > 2000) {
      res.status(400).json({ error: "Invalid message body (must be 1-2000 characters)." });
      return;
    }

    const db = getDB();
    if (!db.contacts) {
      db.contacts = [];
    }

    const newMessage: ContactMessage = {
      id: "c-" + uuid(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      date: new Date().toISOString()
    };

    db.contacts.push(newMessage);
    saveDB(db);

    res.status(201).json({ success: true, message: "Your message has been sent successfully." });
  });

  // POST Submit Review - Rate limited & Validated
  app.post("/api/reviews", rateLimiter(5, 10 * 60 * 1000), (req: Request, res: Response) => {
    const { author, rating, comment, image } = req.body;
    if (!author || typeof author !== "string" || author.trim() === "" || author.length > 80) {
      res.status(400).json({ error: "Invalid author name (must be 1-80 characters)." });
      return;
    }
    const ratingInt = parseInt(rating);
    if (isNaN(ratingInt) || ratingInt < 1 || ratingInt > 5) {
      res.status(400).json({ error: "Rating must be an integer between 1 and 5." });
      return;
    }
    if (!comment || typeof comment !== "string" || comment.trim() === "" || comment.length > 800) {
      res.status(400).json({ error: "Invalid comment body (must be 1-800 characters)." });
      return;
    }
    if (image && (typeof image !== "string" || !image.startsWith("http"))) {
      res.status(400).json({ error: "Image path must be a valid URL string." });
      return;
    }

    const db = getDB();
    const newReview: Review = {
      id: "r-" + uuid(),
      author: author.trim(),
      rating: ratingInt,
      comment: comment.trim(),
      image: image || undefined,
      date: new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' }),
      isApproved: false // Requires admin moderation
    };
    db.reviews.unshift(newReview);
    saveDB(db);
    res.status(201).json(newReview);
  });

  // PUT Approve Review (Admin)
  app.put("/api/reviews/:id/approve", adminAuthMiddleware, (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDB();
    const review = db.reviews.find((r) => r.id === id);
    if (!review) {
      res.status(404).json({ error: "Review not found" });
      return;
    }
    review.isApproved = true;
    saveDB(db);
    res.json(review);
  });

  // DELETE Review (Admin)
  app.delete("/api/reviews/:id", adminAuthMiddleware, (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDB();
    const filtered = db.reviews.filter((r) => r.id !== id);
    db.reviews = filtered;
    saveDB(db);
    res.json({ success: true });
  });

  // GET Coupons (Admin Only)
  app.get("/api/coupons", adminAuthMiddleware, (req: Request, res: Response) => {
    const db = getDB();
    res.json(db.coupons);
  });

  // POST Validate Coupon - Public
  app.post("/api/coupons/validate", (req: Request, res: Response) => {
    const { code, cartAmount } = req.body;
    if (!code) {
      res.status(400).json({ error: "Code is required" });
      return;
    }
    const db = getDB();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!coupon) {
      res.status(404).json({ error: "Invalid or inactive coupon code" });
      return;
    }
    if (coupon.minOrder && cartAmount < coupon.minOrder) {
      res.status(400).json({ error: `Coupon requires minimum order of $${coupon.minOrder}` });
      return;
    }
    res.json(coupon);
  });

  // POST Coupon (Admin)
  app.post("/api/coupons", adminAuthMiddleware, (req: Request, res: Response) => {
    const newCoupon: Coupon = req.body;
    if (!newCoupon.code || !newCoupon.discountType || typeof newCoupon.value !== "number") {
      res.status(400).json({ error: "Missing or invalid coupon parameters" });
      return;
    }
    const db = getDB();
    newCoupon.code = newCoupon.code.toUpperCase();
    newCoupon.isActive = true;
    db.coupons.push(newCoupon);
    saveDB(db);
    res.status(201).json(newCoupon);
  });

  // PUT Coupon (Admin toggle status)
  app.put("/api/coupons/:code", adminAuthMiddleware, (req: Request, res: Response) => {
    const { code } = req.params;
    const db = getDB();
    const coupon = db.coupons.find((c) => c.code === code.toUpperCase());
    if (!coupon) {
      res.status(404).json({ error: "Coupon not found" });
      return;
    }
    coupon.isActive = !coupon.isActive;
    saveDB(db);
    res.json(coupon);
  });

  // GET Public Reservations Count
  app.get("/api/reservations/count", (req: Request, res: Response) => {
    const db = getDB();
    const count = db.reservations.filter((r) => r.status === "confirmed").length;
    res.json({ count });
  });

  // GET Table Reservations & Availability Checker (Admin Only)
  app.get("/api/reservations", adminAuthMiddleware, (req: Request, res: Response) => {
    const db = getDB();
    res.json(db.reservations);
  });

  // POST Table Reservation - Rate Limited & Validated
  app.post("/api/reservations", rateLimiter(10, 15 * 60 * 1000), (req: Request, res: Response) => {
    const { name, phone, guests, date, time, specialRequests } = req.body;
    
    // Strict Field Validations
    if (!name || typeof name !== "string" || name.trim() === "" || name.length > 80) {
      res.status(400).json({ error: "Valid customer name is required (max 80 characters)." });
      return;
    }
    if (!phone || typeof phone !== "string" || phone.trim() === "" || phone.length > 30) {
      res.status(400).json({ error: "Valid contact phone number is required (max 30 characters)." });
      return;
    }
    const guestsNum = parseInt(guests);
    if (isNaN(guestsNum) || guestsNum < 1 || guestsNum > 20) {
      res.status(400).json({ error: "Number of guests must be a valid integer between 1 and 20." });
      return;
    }
    if (!date || typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: "Valid date format YYYY-MM-DD is required." });
      return;
    }
    if (!time || typeof time !== "string" || time.trim() === "") {
      res.status(400).json({ error: "Preferred time slot selection is required." });
      return;
    }

    const db = getDB();
    
    // Live table conflict check simulation:
    // We have 8 tables. Table 1-3 (2-seaters), Table 4-6 (4-seaters), Table 7-8 (6-seaters).
    let assignedTable = -1;
    const tableSizes = [2, 2, 2, 4, 4, 4, 6, 6]; // Index + 1 is table number

    // Filter tables that fit the guest count
    const candidateTables = tableSizes
      .map((size, idx) => ({ tableNumber: idx + 1, size }))
      .filter((t) => t.size >= guestsNum);

    if (candidateTables.length === 0) {
      res.status(400).json({ error: "No tables available to accommodate this group size." });
      return;
    }

    // Find which tables are already booked for this specific date and time slot
    const bookedTables = db.reservations
      .filter((r) => r.date === date && r.time === time && r.status === "confirmed")
      .map((r) => r.tableNumber);

    // Assign the first candidate table that isn't already booked
    const freeTable = candidateTables.find((t) => !bookedTables.includes(t.tableNumber));

    if (!freeTable) {
      res.status(400).json({ error: "We are fully booked for this time slot. Please choose another time or date." });
      return;
    }

    assignedTable = freeTable.tableNumber;

    const newRes: Reservation = {
      id: "res-" + uuid(),
      name: name.trim(),
      phone: phone.trim(),
      guests: guestsNum,
      date,
      time,
      tableNumber: assignedTable,
      specialRequests: specialRequests ? String(specialRequests).slice(0, 300) : "",
      status: "confirmed",
      createdAt: new Date().toISOString()
    };

    db.reservations.unshift(newRes);
    saveDB(db);
    res.status(201).json(newRes);
  });

  // PUT Table Reservation (Admin update status)
  app.put("/api/reservations/:id", adminAuthMiddleware, (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const db = getDB();
    const resv = db.reservations.find((r) => r.id === id);
    if (!resv) {
      res.status(404).json({ error: "Reservation not found" });
      return;
    }
    resv.status = status;
    saveDB(db);
    res.json(resv);
  });

  // GET Orders (Admin Only)
  app.get("/api/orders", adminAuthMiddleware, (req: Request, res: Response) => {
    const db = getDB();
    res.json(db.orders);
  });

  // GET Order Tracking Status - Public (needed for customers to track their pending deliveries/pickups)
  app.get("/api/orders/:id", (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDB();
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.json(order);
  });

  // POST Checkout (Create Order) - Rate Limited & Validated
  app.post("/api/orders", rateLimiter(10, 15 * 60 * 1000), (req: Request, res: Response) => {
    const { customerName, email, phone, items, total, discount, grandTotal, type, address, couponCode } = req.body;
    
    // Validations
    if (!customerName || typeof customerName !== "string" || customerName.trim() === "" || customerName.length > 80) {
      res.status(400).json({ error: "Valid customer name is required (max 80 characters)." });
      return;
    }
    if (!phone || typeof phone !== "string" || phone.trim() === "" || phone.length > 30) {
      res.status(400).json({ error: "Valid contact phone number is required (max 30 characters)." });
      return;
    }
    if (email && (typeof email !== "string" || email.length > 100 || !email.includes("@"))) {
      res.status(400).json({ error: "Provided email is invalid." });
      return;
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Cart cannot be empty. Please choose item combinations." });
      return;
    }
    if (type !== "pickup" && type !== "delivery") {
      res.status(400).json({ error: "Order fulfillment must be either pickup or delivery." });
      return;
    }
    if (type === "delivery" && (!address || typeof address !== "string" || address.trim() === "" || address.length > 250)) {
      res.status(400).json({ error: "Delivery address is required and must be valid." });
      return;
    }

    const db = getDB();
    const orderId = "ord-" + Math.floor(1000 + Math.random() * 9000);

    const newOrder: Order = {
      id: orderId,
      customerName: customerName.trim(),
      email: email ? email.trim() : "",
      phone: phone.trim(),
      items,
      total: Number(total) || 0,
      discount: Number(discount) || 0,
      grandTotal: Number(grandTotal) || 0,
      type,
      address: type === "delivery" ? address.trim() : undefined,
      status: "pending",
      paymentStatus: "paid", // Simulated auto-pay on checkout
      couponCode: couponCode || undefined,
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(newOrder);
    saveDB(db);
    res.status(201).json(newOrder);
  });

  // PUT Update Order Status (Admin)
  app.put("/api/orders/:id", adminAuthMiddleware, (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;
    const db = getDB();
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    saveDB(db);
    res.json(order);
  });

  // GET Analytics (Admin Dashboard Pipeline)
  app.get("/api/analytics", adminAuthMiddleware, (req: Request, res: Response) => {
    const db = getDB();
    
    // Total completed sales
    const completedOrders = db.orders.filter((o) => o.status !== "cancelled" && o.paymentStatus === "paid");
    const totalSales = completedOrders.reduce((sum, o) => sum + o.grandTotal, 0);
    const totalOrders = db.orders.length;
    const totalReservations = db.reservations.filter((r) => r.status === "confirmed").length;
    const averageOrderValue = completedOrders.length > 0 ? parseFloat((totalSales / completedOrders.length).toFixed(2)) : 0;

    // Sales history (last 7 days mapping)
    const salesHistory: { [date: string]: number } = {};
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0];
    }).reverse();

    last7Days.forEach((date) => {
      salesHistory[date] = 0;
    });

    completedOrders.forEach((o) => {
      const orderDate = o.createdAt.split("T")[0];
      if (salesHistory[orderDate] !== undefined) {
        salesHistory[orderDate] += o.grandTotal;
      }
    });

    const salesHistoryList = Object.keys(salesHistory).map((date) => ({
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      amount: parseFloat(salesHistory[date].toFixed(2))
    }));

    // Category Sales Breakdown
    const categorySalesMap: { [cat: string]: number } = {};
    completedOrders.forEach((o) => {
      o.items.forEach((item) => {
        const cat = item.menuItem.category || "Beverages";
        const revenue = item.itemTotal;
        categorySalesMap[cat] = (categorySalesMap[cat] || 0) + revenue;
      });
    });

    const categorySales = Object.keys(categorySalesMap).map((cat) => ({
      name: cat,
      value: parseFloat(categorySalesMap[cat].toFixed(2))
    }));

    const analytics: Analytics = {
      totalSales: parseFloat(totalSales.toFixed(2)),
      totalOrders,
      totalReservations,
      averageOrderValue,
      salesHistory: salesHistoryList,
      categorySales: categorySales.length > 0 ? categorySales : [{ name: "Brewed", value: 100 }]
    };

    res.json(analytics);
  });

  // Vite development server integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve client static production build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[L'Aroma Server] Full-stack engine running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server startup crash:", err);
});
