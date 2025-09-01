import { apiService, Order, Table, MenuItem, WorkingHour, MenuCategory, DashboardData, OrderItem } from '@/lib/api';
import { supabase } from '@/integrations/supabase/client';

// Re-export interfaces for backward compatibility
export type { AuthResponse, User, BusinessProfile, Order, Table, MenuItem, OrderItem, WorkingHour, MenuCategory, DashboardData } from '@/lib/api';

export interface AutomationSettings {
  auto_print_tickets?: boolean;
  priority_alerts?: boolean;
  auto_complete?: boolean;
}

export const authService = {
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      throw new Error(error.message);
    }
    
    return data;
  },
};

export const dashboardService = {
  async getDashboardData(businessId?: string): Promise<DashboardData> {
    try {
      // Fetch all dashboard data from the correct endpoint
      const dashboardData = await apiService.getDashboardOverview(businessId);
      
      return dashboardData;
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },
  
  async getMenuItems() {
    return apiService.getMenuItems();
  },
  
  async getTables() {
    return apiService.getTables();
  },
  
  async getOrders() {
    return apiService.getOrders();
  },
};

export const reportService = {
  async getDailySummary() {
    return apiService.get('/dashboard/reports/daily-summary');
  },
  
  async getDailySales() {
    return apiService.get('/dashboard/reports/daily-sales');
  },
  
  async getWeeklyPerformance() {
    return apiService.get('/dashboard/reports/weekly-performance');
  },
};

export const createDashboardWebSocket = async () => {
  return await apiService.createWebSocketConnection();
};

export const chatService = {
  async sendMessage(message: string) {
    return apiService.sendChatMessage({ message });
  },
};
