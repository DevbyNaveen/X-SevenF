import { useState, useEffect } from 'react';
import { dashboardService, DashboardData } from '@/services/api';

interface UseDashboardDataReturn {
  data: DashboardData;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export const useDashboardData = (): UseDashboardDataReturn => {
  const [data, setData] = useState<DashboardData>({
    revenue: 0,
    activeOrders: 0,
    occupiedTables: 0,
    totalTables: 0,
    staffOnDuty: 0,
    outOfStockItems: 0,
    qrCodeScans: 0,
    orders: [],
    tables: [],
    menuItems: [],
    workingHours: [],
    menuCategories: [],
    automationSettings: {},
    hourlyRevenue: [],
    topMenuItems: []
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all dashboard data
      const dashboardData = await dashboardService.getDashboardData();
      setData(dashboardData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
    
    // Set up real-time updates
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    
    return () => {
      clearInterval(interval);
    };
  }, []);
  
  return {
    data,
    loading,
    error,
    refresh: fetchData
  };
};
