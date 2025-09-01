import { supabase } from '../integrations/supabase/client';

// API Configuration for backend connection
const API_BASE_URL = 'http://localhost:8000/api/v1';
const WS_BASE_URL = 'ws://localhost:8000/ws';

export interface User {
  id: string;
  aud: string;
  role?: string;
  email?: string;
  email_confirmed_at?: string;
  phone?: string;
  confirmed_at?: string;
  last_sign_in_at?: string;
  app_metadata: Record<string, any>;
  user_metadata: Record<string, any>;
  identities?: any[];
  created_at: string;
  updated_at?: string;
  is_anonymous?: boolean;
}

export interface BusinessProfile {
  id: string;
  name: string;
  description?: string;
  category?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
  slug?: string;
  branding_config?: Record<string, any>;
  category_config?: Record<string, any>;
  contact_info?: Record<string, any>;
  phone_config?: Record<string, any>;
  phone_features?: Record<string, any>;
  phone_usage?: Record<string, any>;
  settings?: Record<string, any>;
  custom_number_monthly_cost?: number;
  custom_phone_number?: string;
  custom_phone_sid?: string;
  custom_whatsapp_number?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  subscription_plan?: string;
  subscription_status?: string;
  trial_ends_at?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface OrderItem {
  id?: string;
  menu_item_id?: string;
  name?: string;
  item_name?: string;
  quantity?: number;
  qty?: number;
  price?: number;
  total?: number;
  [key: string]: any; // Allow for additional properties
}

export interface Order {
  id: string;
  business_id: string;
  customer_name?: string;
  customer_phone?: string;
  customer_id?: string;
  table_id?: string;
  table_number?: string;
  items: OrderItem[];
  total_amount: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Table {
  id: string;
  business_id: string;
  table_number: string;
  seats: number;
  is_active: boolean;
  qr_code: string;
  created_at: string;
  updated_at: string;
  // Additional properties that may be added dynamically
  status?: string;
  capacity?: number;
  number?: string;
}

export interface MenuItem {
  id: string;
  business_id: string;
  category_id: string;
  name: string;
  description?: string;
  price: number;
  is_available: boolean;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkingHour {
  id: string;
  business_id: string;
  day_of_week: string;
  open_time: string;
  close_time: string;
  is_open: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuCategory {
  id: string;
  business_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardData {
  revenue: number;
  activeOrders: number;
  occupiedTables: number;
  totalTables: number;
  staffOnDuty: number;
  outOfStockItems: number;
  qrCodeScans: number;
  orders: Order[];
  tables: Table[];
  menuItems: MenuItem[];
  workingHours: WorkingHour[];
  menuCategories: MenuCategory[];
  hourlyRevenue: number[];
  topMenuItems: { name: string; count: number }[];
  metrics?: any;
}

class ApiService {
  private baseURL: string;
  private wsBaseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.wsBaseURL = WS_BASE_URL;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get auth token from Supabase session
    // Using the more reliable approach to get the session
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    
    // Always log token status for debugging authentication issues
    if (!token) {
      console.warn('⚠️  No access token available for request to:', endpoint);
    } else {
      console.log('✅ Access token found for request to:', endpoint);
    }
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        if (response.status === 401) {
          // Handle unauthorized access
          errorMessage = 'Unauthorized access. Please log in again.';
          console.warn('🚨 401 Unauthorized response for request to:', endpoint);
          // Optionally trigger a logout or redirect to login
        } else if (response.status === 403) {
          // Handle forbidden access
          errorMessage = 'Access forbidden. You do not have permission to perform this action.';
        } else if (response.status === 405) {
          // Handle method not allowed
          errorMessage = 'Method not allowed. The requested operation is not supported.';
        } else if (response.status >= 500) {
          // Handle server errors
          errorMessage = 'Server error. Please try again later.';
        }
        
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Health check endpoint
  async healthCheck(): Promise<any> {
    return this.get('/health');
  }

  // Authentication endpoints
  async login(email: string, password: string): Promise<any> {
    console.log('🔐 Attempting login with email:', email);
    
    // Use Supabase authentication instead of direct backend call
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error('❌ Login failed:', error);
      throw new Error(error.message || 'Login failed');
    }
    
    console.log('✅ Login successful, session established');
    
    // The session token will be automatically attached to subsequent requests
    return data;
  }

  // Dashboard endpoints
  async getDashboardOverview(businessId?: string): Promise<any> {
    if (businessId) {
      return this.get(`/dashboard/${businessId}`);
    }
    return this.get('/dashboard');
  }

  async getDashboardAnalytics(): Promise<any> {
    return this.get('/dashboard/analytics');
  }

  async getDashboardData(businessId?: string): Promise<DashboardData> {
    if (businessId) {
      return this.get(`/dashboard/${businessId}`);
    }
    return this.get('/dashboard');
  }

  // Menu Management endpoints
  async getMenuCategories(): Promise<MenuCategory[]> {
    return this.get('/menu_categories');
  }

  async createMenuCategory(data: Partial<MenuCategory>): Promise<MenuCategory> {
    return this.post('/menu_categories', data);
  }

  async updateMenuCategory(id: string, data: Partial<MenuCategory>): Promise<MenuCategory> {
    return this.put(`/menu_categories/${id}`, data);
  }

  async deleteMenuCategory(id: string): Promise<void> {
    return this.delete(`/menu_categories/${id}`);
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return this.get('/menu_items');
  }

  async getMenuItem(id: string): Promise<MenuItem> {
    return this.get(`/menu_items/${id}`);
  }

  async createMenuItem(data: Partial<MenuItem>): Promise<MenuItem> {
    return this.post('/menu_items', data);
  }

  async updateMenuItem(id: string, data: Partial<MenuItem>): Promise<MenuItem> {
    return this.put(`/menu_items/${id}`, data);
  }

  async deleteMenuItem(id: string): Promise<void> {
    return this.delete(`/menu_items/${id}`);
  }

  // Orders endpoints
  async getOrders(filters?: Record<string, any>): Promise<Order[]> {
    const queryParams = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return this.get(`/orders${queryParams}`);
  }

  async getOrder(id: string): Promise<Order> {
    return this.get(`/orders/${id}`);
  }

  async createOrder(data: Partial<Order>): Promise<Order> {
    return this.post('/orders', data);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    return this.put(`/orders/${id}/status`, { status });
  }

  async getLiveOrders(): Promise<Order[]> {
    return this.get('/orders/live');
  }

  // Reservations endpoints
  async getReservations(): Promise<any[]> {
    return this.get('/reservations');
  }

  async createReservation(data: any): Promise<any> {
    return this.post('/reservations', data);
  }

  async updateReservation(id: string, data: any): Promise<any> {
    return this.put(`/reservations/${id}`, data);
  }

  async deleteReservation(id: string): Promise<void> {
    return this.delete(`/reservations/${id}`);
  }

  async getLiveReservations(): Promise<any[]> {
    return this.get('/reservations/live');
  }

  // Chat endpoints
  async getChatConversations(): Promise<any[]> {
    return this.get('/chat/conversations');
  }

  async getChatConversation(id: string): Promise<any> {
    return this.get(`/chat/conversations/${id}`);
  }

  async sendChatMessage(data: any): Promise<any> {
    return this.post('/chat/message', data);
  }

  async closeChatConversation(id: string): Promise<void> {
    return this.post(`/chat/conversations/${id}/close`);
  }

  // Settings endpoints
  async getSettings(): Promise<any> {
    return this.get('/settings');
  }

  async updateSettings(data: any): Promise<any> {
    return this.put('/settings', data);
  }

  async getBusinessProfile(userId: string): Promise<any> {
    // Get business by user ID - should return business data with ID
    try {
      // First, get businesses for this user
      const businesses = await this.get(`/business`);
      
      if (Array.isArray(businesses) && businesses.length > 0) {
        // Return the first business for this user
        return businesses[0];
      }
      
      // If no businesses found, return null
      return null;
    } catch (error) {
      console.error('Error fetching business profile:', error);
      return null;
    }
  }

  async getBusinessById(businessId: string): Promise<any> {
    // Get specific business by ID using correct endpoint format
    try {
      return await this.get(`/business/${businessId}`);
    } catch (error) {
      console.error('Error fetching business by ID:', error);
      return null;
    }
  }

  async updateBusinessProfile(data: any): Promise<any> {
    return this.put('/business/profile', data);
  }

  // Staff Management endpoints
  async getStaff(): Promise<any[]> {
    return this.get('/staff');
  }

  async addStaff(data: any): Promise<any> {
    return this.post('/staff', data);
  }

  async updateStaff(id: string, data: any): Promise<any> {
    return this.put(`/staff/${id}`, data);
  }

  async removeStaff(id: string): Promise<void> {
    return this.delete(`/staff/${id}`);
  }

  // WebSocket connection
  async createWebSocketConnection(): Promise<WebSocket> {
    // Get auth token from Supabase session
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    const wsUrl = `${this.wsBaseURL}/dashboard${token ? `?token=${token}` : ''}`;
    return new WebSocket(wsUrl);
  }

  // Additional helper methods
  async getTables(): Promise<Table[]> {
    return this.get('/restaurant_tables');
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Export the base URLs for direct use if needed
export { API_BASE_URL, WS_BASE_URL };