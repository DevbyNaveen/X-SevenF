import { createWebSocket } from '@/lib/websocket';
import { supabase } from '@/integrations/supabase/client';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    business_id: string;
  };
}

export interface Order {
  id: string;
  business_id: string;
  customer_name?: string;
  customer_phone?: string;
  customer_id?: string;
  table_id?: string;
  table_number?: string;
  items: any;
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
  automationSettings: Record<string, any>;
  hourlyRevenue: number[];
  topMenuItems: { name: string; count: number }[];
  metrics?: any;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }
    
    return response.json();
  },
};

export const dashboardService = {
  async getDashboardData(): Promise<DashboardData> {
    try {
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Get user's business by querying businesses table with user_id
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', user.id)
        .single();
      
      if (businessError) {
        throw new Error('Failed to fetch business data');
      }
      
      const businessId = businessData?.id;
      if (!businessId) {
        throw new Error('Business not found for user');
      }
      
      // Fetch all dashboard data in parallel
      const [
        ordersData,
        tablesData,
        menuItemsData,
        workingHoursData,
        menuCategoriesData
      ] = await Promise.all([
        supabase.from('orders').select('*').eq('business_id', businessId),
        supabase.from('tables').select('*').eq('business_id', businessId),
        supabase.from('menu_items').select('*').eq('business_id', businessId),
        supabase.from('working_hours').select('*').eq('business_id', businessId),
        supabase.from('menu_categories').select('*').eq('business_id', businessId)
      ]);
      
      // Check for errors
      if (ordersData.error) throw new Error('Failed to fetch orders');
      if (tablesData.error) throw new Error('Failed to fetch tables');
      if (menuItemsData.error) throw new Error('Failed to fetch menu items');
      if (workingHoursData.error) throw new Error('Failed to fetch working hours');
      if (menuCategoriesData.error) throw new Error('Failed to fetch menu categories');
      
      // Calculate dashboard metrics
      const orders = ordersData.data || [];
      const tables = tablesData.data || [];
      const menuItems = menuItemsData.data || [];
      const workingHours = workingHoursData.data || [];
      const menuCategories = menuCategoriesData.data || [];
      
      // Calculate metrics
      const activeOrders = orders.filter(order => order.status !== 'completed').length;
      const occupiedTables = tables.filter(table => table.is_active).length;
      const totalTables = tables.length;
      
      // Calculate revenue (sum of completed orders)
      const revenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + (order.total_amount || 0), 0);
      
      // Calculate additional metrics
      const outOfStockItems = menuItems.filter(item => !item.is_available).length;
      
      // Calculate hourly revenue based on order timestamps
      const hourlyRevenue = Array(24).fill(0);
      orders.forEach(order => {
        if (order.created_at) {
          const hour = new Date(order.created_at).getHours();
          hourlyRevenue[hour] += order.total_amount || 0;
        }
      });
      
      // Calculate top menu items based on order items
      const menuItemCounts: Record<string, number> = {};
      orders.forEach(order => {
        try {
          // Parse the JSON items field
          let orderItems: any[] = [];
          if (typeof order.items === 'string') {
            orderItems = JSON.parse(order.items);
          } else if (Array.isArray(order.items)) {
            orderItems = order.items;
          } else if (order.items && typeof order.items === 'object') {
            // Handle case where items is already parsed but not an array
            orderItems = [order.items];
          }
          
          // Count each item
          orderItems.forEach((item: any) => {
            const itemName = (item.name || item.item_name || 'Unknown Item').toString();
            const quantity = parseInt(item.quantity || item.qty || '1');
            menuItemCounts[itemName] = (menuItemCounts[itemName] || 0) + quantity;
          });
        } catch (error) {
          console.warn('Error parsing order items for order:', order.id, error);
        }
      });
      
      const topMenuItems = Object.entries(menuItemCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));
      
      // For now, we'll use placeholder values for fields that require additional backend implementation
      // These would ideally be fetched or calculated from the backend in a full implementation
      return {
        revenue,
        activeOrders,
        occupiedTables,
        totalTables,
        staffOnDuty: 0, // Placeholder - would require staff management system
        outOfStockItems,
        qrCodeScans: 0, // Placeholder - would require QR code tracking system
        orders,
        tables,
        menuItems,
        workingHours,
        menuCategories,
        automationSettings: {}, // Placeholder - would require automation settings system
        hourlyRevenue,
        topMenuItems
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },
  
  async getMenuItems() {
    const response = await fetch(`${API_BASE_URL}/menu/items`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch menu items');
    }
    
    return response.json();
  },
  
  async getTables() {
    const response = await fetch(`${API_BASE_URL}/tables`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch tables');
    }
    
    return response.json();
  },
  
  async getOrders() {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }
    
    return response.json();
  },
};

export const reportService = {
  async getDailySummary() {
    const response = await fetch(`${API_BASE_URL}/are/reports/daily-summary`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch daily summary');
    }
    
    return response.json();
  },
  
  async getDailySales() {
    const response = await fetch(`${API_BASE_URL}/are/reports/daily-sales`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch daily sales');
    }
    
    return response.json();
  },
  
  async getWeeklyPerformance() {
    const response = await fetch(`${API_BASE_URL}/are/reports/weekly-performance`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch weekly performance');
    }
    
    return response.json();
  },
};

export const createDashboardWebSocket = (businessId: string, sessionId: string) => {
  return createWebSocket(`ws://localhost:8000/api/v1/chat/ws/dashboard/${businessId}/${sessionId}`);
};

export const chatService = {
  async sendMessage(businessId: string, sessionId: string, message: string) {
    const response = await fetch(`${API_BASE_URL}/chat/dashboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
      body: JSON.stringify({
        business_id: businessId,
        session_id: sessionId,
        message,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to send message');
    }
    
    return response.json();
  },
};
