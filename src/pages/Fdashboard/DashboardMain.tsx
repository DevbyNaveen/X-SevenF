import React, { useState, useEffect } from 'react';
import { useDashboardData } from '../../hooks/useDashboardData';
import AnalyticsPanel from '../../components/AnalyticsPanel';
import EnhancedChatInterface from '../../components/EnhancedChatInterface';
import { MenuManagementSection } from './MenuManagementSection.tsx';
import { TableManagementSection } from './TableManagementSection.tsx';
import { WorkingHoursSection } from './WorkingHoursSection.tsx';
import { CustomerDataSection } from './CustomerDataSection.tsx';
import { KitchenWorkflowsSection } from './KitchenWorkflowsSection.tsx';
import { AddMenuItemSection } from './AddMenuItemSection.tsx';
import { AddCategorySection } from './AddCategorySection.tsx';
import { UploadMenuPDFSection } from './UploadMenuPDFSection.tsx';
import { GenerateQRCodesSection } from './GenerateQRCodesSection.tsx';
import { ImportCustomerDataSection } from './ImportCustomerDataSection.tsx';
import { CreateStaffScheduleSection } from './CreateStaffScheduleSection.tsx';
import { TableOperationsSection } from './TableOperationsSection.tsx';
import { DefaultDashboardView } from './DefaultDashboardView.tsx';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { apiService } from '@/lib/api';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  UtensilsCrossed, 
  LayoutGrid, 
  Clock, 
  ShoppingCart, 
  FileText, 
  Users, 
  Settings, 
  Plus, 
  FolderPlus, 
  QrCode, 
  Upload, 
  Calendar, 
  LogOut,
  BarChart,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { User, BusinessProfile, Order, Table, MenuItem, MenuCategory, WorkingHour } from '../../services/api';

export const DashboardMain = () => {
  // State management
  const [activeSection, setActiveSection] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [localBusinessProfile, setLocalBusinessProfile] = useState<BusinessProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([]);
  
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // Fetch all dashboard data only when user is authenticated
  const { data: dashboardData, loading, error, refresh, businessProfile: hookBusinessProfile } = useDashboardData(user?.id);
  
  // Update state with fetched data
  useEffect(() => {
    if (dashboardData) {
      setOrders(dashboardData.orders);
      setTables(dashboardData.tables);
      setMenuItems(dashboardData.menuItems);
      setCategories(dashboardData.menuCategories);
      setWorkingHours(dashboardData.workingHours);
    }
    
    // Set business profile from hook
    if (hookBusinessProfile) {
      setLocalBusinessProfile(hookBusinessProfile);
    }
  }, [dashboardData, hookBusinessProfile]);
  
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        window.location.href = 'http://localhost:3001/auth'; // Redirect to landing page auth
      }
    };
    checkSession();
  }, []);
  
  // Handle logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: 'Logout Error',
        description: error.message || 'Failed to sign out.',
        variant: 'destructive',
      });
    } else {
      window.location.href = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:3001/auth';
    }
  };
  
  // Navigation items
  const mainNavigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'AI Assistant', icon: MessageSquare },
    { id: 'menu', label: 'Menu Management', icon: UtensilsCrossed },
    { id: 'tables', label: 'Table Management', icon: LayoutGrid },
    { id: 'hours', label: 'Working Hours', icon: Clock },
    { id: 'customer_data', label: 'Customer Data', icon: Users },
    { id: 'kitchen_workflows', label: 'Kitchen Workflows', icon: Settings },
  ];
  
  const quickActionsItems = [
    { id: 'add_menu_item', label: 'Add Menu Item', icon: Plus },
    { id: 'add_category', label: 'Add Category', icon: FolderPlus },
    { id: 'upload_menu_pdf', label: 'Upload Menu PDF', icon: Upload },
    { id: 'generate_qr_codes', label: 'Generate QR Codes', icon: QrCode },
  ];
  
  const dataManagementItems = [
    { id: 'import_customer_data', label: 'Import Customer Data', icon: Users },
    { id: 'create_staff_schedule', label: 'Create Staff Schedule', icon: Calendar },
    { id: 'table_operations', label: 'Table Operations', icon: LayoutGrid },
  ];
  
  // Render main content based on active section
  const renderMainContent = () => {
    switch (activeSection) {
      case 'chat': 
        return <EnhancedChatInterface businessName="Restaurant" />;
      case 'menu': 
        return <MenuManagementSection 
          menuItems={menuItems} 
          categories={categories} 
          setMenuItems={setMenuItems} 
          setCategories={setCategories} 
          businessProfile={localBusinessProfile}
        />;
      case 'tables': 
        return <TableManagementSection 
          tables={tables} 
          setTables={setTables} 
          businessProfile={localBusinessProfile}
        />;
      case 'hours': 
        return <WorkingHoursSection 
          workingHours={workingHours} 
          setWorkingHours={setWorkingHours} 
          businessProfile={localBusinessProfile}
        />;
      case 'customer_data': 
        return <CustomerDataSection orders={orders} />;
      case 'kitchen_workflows': 
        return <KitchenWorkflowsSection 
          orders={orders} 
          setOrders={setOrders} 
        />;
      case 'add_menu_item': 
        return <AddMenuItemSection 
          categories={categories} 
          menuItems={menuItems} 
          setMenuItems={setMenuItems} 
          businessProfile={localBusinessProfile}
        />;
      case 'add_category': 
        return <AddCategorySection 
          categories={categories} 
          setCategories={setCategories} 
          businessProfile={localBusinessProfile}
        />;
      case 'upload_menu_pdf': 
        return <UploadMenuPDFSection />;
      case 'generate_qr_codes': 
        return <GenerateQRCodesSection />;
      case 'import_customer_data': 
        return <ImportCustomerDataSection />;
      case 'create_staff_schedule': 
        return <CreateStaffScheduleSection />;
      case 'table_operations': 
        return <TableOperationsSection tables={tables} setTables={setTables} />;
      default: 
        return <DefaultDashboardView 
          data={dashboardData || {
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
          }}
          businessProfile={localBusinessProfile}
          onRefresh={refresh}
        />;
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-900">
        <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-lg max-w-md">
          <div className="text-red-500 mb-4">
            <Activity className="h-16 w-16 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Error Loading Dashboard</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }
  
  // Separate Panel Dashboard Layout - Distinct Rounded Rectangles
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-6">
      <div className="h-[calc(100vh-3rem)] flex gap-6">
        
        {/* Left Panel - Separate Rounded Rectangle */}
        <div className="w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-700 dark:to-slate-600">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <UtensilsCrossed className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white">{localBusinessProfile?.name || 'Restaurant'}</h1>
                <p className="text-xs text-slate-600 dark:text-slate-300">Enterprise Dashboard</p>
              </div>
            </div>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {/* Main Navigation */}
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-2">Main Navigation</h3>
              {mainNavigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activeSection === item.id
                        ? 'bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 text-blue-700 dark:text-blue-300 shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            
            {/* Quick Actions Section */}
            <div className="mb-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-2">Quick Actions</h3>
              {quickActionsItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            
            {/* Data Management Categories */}
            <div className="mb-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-2">Data Management</h3>
              {dataManagementItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            
            {/* File Upload Areas */}
            <div className="mb-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-2">File Upload Areas</h3>
              <div className="space-y-2 px-2">
                <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  Menu PDFs and images
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  Staff schedules
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  Sales reports
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  Customer feedback
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer">
                  <FileText className="h-4 w-4" />
                  Marketing materials
                </div>
              </div>
            </div>
          </nav>
          
          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white hover:shadow-sm transition-all duration-200"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Center Panel - Separate Rounded Rectangle */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
                  {activeSection === 'dashboard' ? 'Overview' : activeSection.replace('_', ' ')}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {activeSection === 'dashboard' && "Welcome back! Here's your business overview"}
                  {activeSection === 'chat' && "AI-powered assistance for your restaurant"}
                  {activeSection === 'menu' && "Manage your menu and categories"}
                  {activeSection === 'tables' && "Table management and QR code generation"}
                  {activeSection === 'hours' && "Configure your operating schedule"}
                  {activeSection === 'add_menu_item' && "Add new menu items with photos"}
                  {activeSection === 'add_category' && "Organize your menu with new categories"}
                  {activeSection === 'upload_menu_pdf' && "Upload menu PDFs for bulk import"}
                  {activeSection === 'generate_qr' && "Generate QR codes for tables and menus"}
                  {activeSection === 'import_customers' && "Import customer data from CSV files"}
                  {activeSection === 'create_schedule' && "Create and manage staff schedules"}
                  {activeSection === 'menu_management' && "Manage your complete menu system"}
                  {activeSection === 'table_operations' && "Configure table layouts and operations"}
                  {activeSection === 'kitchen_workflows' && "Optimize kitchen order processing"}
                  {activeSection === 'customer_data' && "Manage customer information and loyalty"}
                  {activeSection === 'supplier_files' && "Organize supplier contracts and invoices"}
                  {activeSection === 'compliance' && "Manage compliance documents and certifications"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-green-700 dark:text-green-300">Live</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-8">
            <div className="flex-1 overflow-auto p-6">
              {renderMainContent()}
            </div>
          </div>
        </div>

        {/* Right Panel - Separate Rounded Rectangle */}
        <div className="w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-700 dark:to-slate-600">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Analytics & Outputs</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">Real-time insights and reports</p>
            </div>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto">
            <AnalyticsPanel 
              orders={orders} 
              tables={tables} 
              menuItems={menuItems} 
              businessName={localBusinessProfile?.name || 'Restaurant'} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};
