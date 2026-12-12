import type { User, Product, Order, RepairRequest, ReturnRequest, Feedback, NotificationItem } from '../types/index';

export const initialUsers: User[] = [
  {
    id: 'u1',
    name: 'Sarah Ahmed',
    email: 'customer@demo.com',
    password: '123',
    role: 'Customer',
    address: '15 El-Moez St, Cairo, Egypt',
  },
  {
    id: 'u2',
    name: 'Artisan Wood Workshop',
    email: 'workshop@demo.com',
    password: '123',
    role: 'Workshop',
  },
  {
    id: 'u3',
    name: 'Platform Support Team',
    email: 'support@demo.com',
    password: '123',
    role: 'SupportTeam',
  },
];

export const initialProducts: Product[] = [
  {
    id: 'p1',
    name: 'Upcycled Vintage Beech Chair',
    category: 'Chairs',
    description: 'Classic solid beech chair restored with eco-friendly matte finish and premium linen upholstery.',
    price: 240,
    stock: 5,
    isUpcycled: true,
    image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'p2',
    name: 'Reclaimed Oak Coffee Table',
    category: 'Tables',
    description: 'Handcrafted center table made from reclaimed oak wood with matte black steel legs.',
    price: 380,
    stock: 3,
    isUpcycled: true,
    image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'p3',
    name: 'Minimalist Dresser Unit',
    category: 'Storage',
    description: 'Modern 4-drawer storage unit ideal for bedrooms and home offices.',
    price: 520,
    stock: 2,
    isUpcycled: false,
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'p4',
    name: 'Handcrafted Driftwood Floor Lamp',
    category: 'Lighting',
    description: 'Unique artisanal standing lamp built from salvaged timber offcuts.',
    price: 135,
    stock: 8,
    isUpcycled: true,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
  },
];

export const initialOrders: Order[] = [
  {
    id: 'ORD-1001',
    customerId: 'u1',
    customerName: 'Sarah Ahmed',
    items: [{ productId: 'p1', productName: 'Upcycled Vintage Beech Chair', quantity: 1, unitPrice: 240 }],
    total: 240,
    date: '2026-12-08',
    status: 'Delivered',
    shippingAddress: '15 El-Moez St, Cairo, Egypt',
  },
];

export const initialRepairRequests: RepairRequest[] = [
  {
    id: 'REP-201',
    customerId: 'u1',
    customerName: 'Sarah Ahmed',
    item: 'Antique Dining Table',
    description: 'Needs full sanding, walnut wood stain refinishing, and leg joint reinforcement.',
    status: 'Pending',
  },
];

export const initialReturnRequests: ReturnRequest[] = [];

export const initialFeedbacks: Feedback[] = [
  {
    id: 'FB-1',
    customerId: 'u1',
    customerName: 'Sarah Ahmed',
    orderId: 'ORD-1001',
    comment: 'Amazing craftsmanship on the upcycled chair! Arrived right on schedule.',
    rating: 5,
    visible: true,
    date: '2026-12-09',
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'n1',
    userId: 'u1',
    message: 'Your order ORD-1001 has been delivered.',
    timestamp: '2 hours ago',
    read: false,
  },
];