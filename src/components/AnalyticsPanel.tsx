import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ChefHat, 
  TrendingUp, 
  Users, 
  Clock, 
  Download, 
  BarChart3, 
  Calendar, 
  FileText, 
  QrCode, 
  UserCheck, 
  DollarSign, 
  PieChart, 
  Activity,
  ShoppingCart,
  UtensilsCrossed
} from 'lucide-react';

type Order = {
  id: string;
  business_id: string;
  customer_name: string;
  customer_phone: string;
  table_id?: string;
  total_amount: number;
  status: string;
  created_at: string;
  updated_at: string;
  notes: string;
  items: any;
};

type Table = {
  id: string;
  business_id: string;
  table_number: string;
  seats: number;
  is_active: boolean;
  qr_code: string;
  created_at: string;
  updated_at: string;
};

type MenuItem = {
  id: string;
  business_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

interface AnalyticsPanelProps {
  orders: Order[];
  tables: Table[];
  menuItems: MenuItem[];
  businessName: string;
}

const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ orders, tables, menuItems, businessName }) => {
  // Calculate today's orders
  const today = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter(order => 
    order.created_at.startsWith(today)
  );

  // Kitchen Dashboard Data
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const averagePrepTime = 12; // minutes
  const staffOnDuty = 5;

  // Sales Overview
  const hourlyRevenue = Array(24).fill(0);
  todayOrders.forEach(order => {
    const hour = new Date(order.created_at).getHours();
    hourlyRevenue[hour] += order.total_amount;
  });
  
  const peakHour = hourlyRevenue.reduce((maxIndex, value, index, array) => 
    value > array[maxIndex] ? index : maxIndex, 0
  );
  
  const totalRevenue = todayOrders.reduce((sum, order) => sum + order.total_amount, 0);
  
  // Customer Flow
  const occupiedTables = tables.filter(t => t.is_active).length;
  const tableTurnoverRate = tables.length > 0 ? Math.round((occupiedTables / tables.length) * 100) : 0;
  
  // Menu Performance
  const bestSellers = menuItems
    .map(item => ({
      ...item,
      orderCount: orders.filter(order => {
        if (Array.isArray(order.items)) {
          return order.items.some((i: any) => i.menu_item_id === item.id);
        }
        return false;
      }).length
    }))
    .sort((a, b) => b.orderCount - a.orderCount)
    .slice(0, 3);
  
  const worstSellers = menuItems
    .map(item => ({
      ...item,
      orderCount: orders.filter(order => {
        if (Array.isArray(order.items)) {
          return order.items.some((i: any) => i.menu_item_id === item.id);
        }
        return false;
      }).length
    }))
    .sort((a, b) => a.orderCount - b.orderCount)
    .slice(0, 3);

  // Customer Insights
  const newCustomers = 12;
  const returningCustomers = 28;
  const avgSpend = totalRevenue / Math.max(todayOrders.length, 1);
  
  return (
    <div className="space-y-6">
      {/* Real-Time Performance Metrics */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Real-Time Performance</h3>
        
        <div className="grid grid-cols-1 gap-4">
          {/* Kitchen Dashboard */}
          <Card className="border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <ChefHat className="h-4 w-4" />
                Kitchen Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{pendingOrders}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Orders Queue</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{averagePrepTime}m</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Avg Prep Time</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{staffOnDuty}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Staff On Duty</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Sales Overview */}
          <Card className="border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" />
                Sales Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">${totalRevenue.toFixed(2)}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Today's Revenue</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{peakHour}:00</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Peak Hour</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">${avgSpend.toFixed(2)}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Avg Order</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Customer Flow */}
          <Card className="border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4" />
                Customer Flow
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{tableTurnoverRate}%</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Table Turnover</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">8m</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Avg Wait Time</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Menu Performance */}
          <Card className="border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <UtensilsCrossed className="h-4 w-4" />
                Menu Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Best Sellers</p>
                  <div className="space-y-1">
                    {bestSellers.map((item, index) => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {item.orderCount} orders
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 mt-2">Low Performers</p>
                  <div className="space-y-1">
                    {worstSellers.map((item, index) => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {item.orderCount} orders
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Visual Analytics */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Visual Analytics</h3>
        
        <div className="grid grid-cols-1 gap-4">
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4" />
                Revenue Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-32 flex items-end justify-between pt-4">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="flex flex-col items-center flex-1 px-1">
                    <div 
                      className="w-full bg-gradient-to-t from-blue-500 to-blue-300 dark:from-blue-600 dark:to-blue-400 rounded-t" 
                      style={{ height: `${Math.random() * 80 + 20}%` }}
                    ></div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <PieChart className="h-4 w-4" />
                Menu Heat Map
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-32 flex items-center justify-center">
                <div className="relative w-24 h-24 rounded-full border-4 border-blue-500 flex items-center justify-center">
                  <div className="absolute w-16 h-16 rounded-full border-4 border-green-500 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-4 border-amber-500"></div>
                  </div>
                  <span className="text-xs font-bold">Peak</span>
                </div>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Lunch</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-500 rounded"></div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Dinner</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-amber-500 rounded"></div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Snacks</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Customer Insights */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Customer Insights</h3>
        
        <Card className="border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20">
          <CardContent className="pt-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{newCustomers}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">New Customers</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{returningCustomers}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Returning</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">${avgSpend.toFixed(2)}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Avg Spend</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Generated Reports & Download Center */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Reports & Downloads</h3>
        
        <div className="space-y-3">
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Daily Sales Summary</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">PDF Report</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs">
                  <Download className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                    <UtensilsCrossed className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Menu Performance</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Excel Spreadsheet</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs">
                  <Download className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg">
                    <QrCode className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Table QR Codes</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">ZIP Archive</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs">
                  <Download className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Business Intelligence Widgets */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Business Intelligence</h3>
        
        <div className="grid grid-cols-1 gap-3">
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg mt-0.5">
                  <Activity className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Peak Hours Prediction</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Expected peak: 12:00-14:00 & 18:00-20:00</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-cyan-100 dark:bg-cyan-900/50 rounded-lg mt-0.5">
                  <TrendingUp className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Revenue Forecast</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Projected: $2,450 this week (+8%)</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-slate-200 dark:border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg mt-0.5">
                  <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Customer Retention</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Retention rate: 72% (target: 80%)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel;
