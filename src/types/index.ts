export type Role = 'Customer' | 'Workshop' | 'SupportTeam';

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded';
export type RequestStatus = 'Pending' | 'Quoted' | 'Accepted' | 'InProgress' | 'Completed' | 'Rejected' | 'Cancelled';

export interface NotificationItem {
  id: string;
  userId: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  address?: string; 
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  isUpcycled?: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  date: string;
  status: OrderStatus;
  shippingAddress: string;
}

export interface Quote {
  price: number;
  days: number;
  notes?: string;
}

export interface RepairRequest {
  id: string;
  customerId: string;
  customerName: string;
  item: string;
  description: string;
  status: RequestStatus;
  quote?: Quote;
  artisanHired?: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  reason: string;
  status: RequestStatus;
  orderDate: string; 
}

export interface Feedback {
  id: string;
  customerId: string;
  customerName: string;
  orderId?: string;
  comment: string;
  rating: number;
  visible: boolean;
  date: string;
}