import { useState, useEffect, useRef } from 'react';
import { dashboardService, DashboardData, BusinessProfile, Order, Table, MenuItem, WorkingHour, MenuCategory } from '@/services/api';
import { apiService } from '@/lib/api';
import { useToast } from './use-toast'; // Import useToast hook

interface UseDashboardDataReturn {
  data: DashboardData;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  businessProfile: BusinessProfile | null;
}

export const useDashboardData = (userId?: string): UseDashboardDataReturn => {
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
    hourlyRevenue: [],
    topMenuItems: []
  });
  
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  
  const fetchBusinessProfile = async () => {
    try {
      if (userId) {
        const profile = await apiService.getBusinessProfile(userId);
        setBusinessProfile(profile);
        return profile;
      }
      return null;
    } catch (err) {
      console.error('Error fetching business profile:', err);
      return null;
    }
  };
  
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!userId) {
        setLoading(false);
        return; // Don't fetch if no user ID
      }
      
      // Fetch business profile first to get the business ID
      const profile = await fetchBusinessProfile();
      
      if (profile && profile.id) {
        // Fetch all dashboard data with business ID
        const dashboardData = await dashboardService.getDashboardData(profile.id);
        setData(dashboardData);
      } else {
        // If no business profile found, show appropriate message
        setError('No business profile found. Please create a business profile first.');
        setData({
          revenue: 0,
          activeOrders: 0,
          occupiedTables: 0,
          totalTables: 0,
          staffOnDuty: 0,
          outOfStockItems: 0,
          qrCodeScans: 0,
          hourlyRevenue: [],
          orders: [],
          tables: [],
          menuItems: [],
          menuCategories: [],
          workingHours: [],
          topMenuItems: []
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };
  
  // Handle WebSocket messages for real-time updates
  const handleWebSocketMessage = (event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      
      // Simplified switch for used events
      switch (data.type) {
        case 'order_updated':
          fetchData();
          break;
        case 'menu_updated':
          fetchData();
          break;
        case 'table_status':
          fetchData();
          break;
        default:
          console.log('Unknown WebSocket event:', data);
      }
    } catch (err) {
      console.error('Error parsing WebSocket message:', err);
    }
  };
  
  // Initialize WebSocket connection
  const initWebSocket = async () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    try {
      wsRef.current = await apiService.createWebSocketConnection();
      
      if (wsRef.current) {
        wsRef.current.onopen = () => {
          console.log('WebSocket connected');
        };
        
        wsRef.current.onmessage = handleWebSocketMessage;
        
        wsRef.current.onerror = (error) => {
          console.error('WebSocket error:', error);
          const { toast } = useToast();
          toast({
            title: 'WebSocket Error',
            description: 'Connection lost. Attempting to reconnect...',
            variant: 'destructive',
          });
        };
        
        wsRef.current.onclose = () => {
          console.log('WebSocket disconnected');
          const { toast } = useToast();
          toast({
            title: 'WebSocket Disconnected',
            description: 'Reconnecting in 5 seconds...',
            variant: 'destructive',
          });
          setTimeout(initWebSocket, 5000);
        };
      }
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  };
  
  useEffect(() => {
    fetchData();
    
    // Initialize WebSocket connection
    (async () => {
      await initWebSocket();
    })();
    
    // Set up periodic refresh as fallback
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    
    return () => {
      clearInterval(interval);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);
  
  return {
    data,
    loading,
    error,
    refresh: fetchData,
    businessProfile
  };
};
