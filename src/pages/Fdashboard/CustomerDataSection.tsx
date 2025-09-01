import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { 
  Users, 
  TrendingUp, 
  DollarSign,
  Calendar,
  Clock
} from 'lucide-react';
import { Order, OrderItem } from '../../services/api';

interface CustomerDataSectionProps {
  orders: Order[];
}

export const CustomerDataSection = ({ orders }: CustomerDataSectionProps) => {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week');
  
  // Filter orders based on time range
  const filteredOrders = orders.filter(order => {
    if (timeRange === 'all') return true;
    
    const orderDate = new Date(order.created_at);
    const now = new Date();
    
    if (timeRange === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return orderDate >= oneWeekAgo;
    }
    
    if (timeRange === 'month') {
      const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      return orderDate >= oneMonthAgo;
    }
    
    return true;
  });
  
  // Calculate customer analytics
  const totalCustomers = new Set(filteredOrders.map(order => order.customer_id)).size;
  const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
  const avgOrderValue = filteredOrders.length > 0 ? totalRevenue / filteredOrders.length : 0;
  
  // Calculate order trends
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const ordersToday = filteredOrders.filter(order => 
    new Date(order.created_at).toDateString() === today.toDateString()
  ).length;
  
  const ordersYesterday = filteredOrders.filter(order => 
    new Date(order.created_at).toDateString() === yesterday.toDateString()
  ).length;
  
  const orderTrend = ordersYesterday > 0 
    ? ((ordersToday - ordersYesterday) / ordersYesterday) * 100 
    : (ordersToday > 0 ? 100 : 0);
  
  // Popular items (simplified)
  const itemCounts: Record<string, number> = {};
  filteredOrders.forEach(order => {
    if (order.items) {
      order.items.forEach((item: OrderItem) => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.quantity;
      });
    }
  });
  
  const popularItems = Object.entries(itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Customer Analytics</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Insights into your customer behavior and sales performance</p>
      </div>
      
      {/* Time Range Selector */}
      <div className="flex gap-2">
        <Button 
          variant={timeRange === 'week' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTimeRange('week')}
        >
          This Week
        </Button>
        <Button 
          variant={timeRange === 'month' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTimeRange('month')}
        >
          This Month
        </Button>
        <Button 
          variant={timeRange === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTimeRange('all')}
        >
          All Time
        </Button>
      </div>
      
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Customers</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{totalCustomers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Revenue</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">${totalRevenue.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Avg. Order Value</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">${avgOrderValue.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-purple-50 to-fuchsia-50 dark:from-purple-900/20 dark:to-fuchsia-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Orders Today</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{ordersToday}</p>
                <div className="flex items-center mt-1">
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ${orderTrend >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                  >
                    {orderTrend >= 0 ? '↑' : '↓'} {Math.abs(orderTrend).toFixed(1)}%
                  </Badge>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">vs yesterday</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Popular Items */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Popular Menu Items</CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            Top-selling items in the selected time period
          </CardDescription>
        </CardHeader>
        <CardContent>
          {popularItems.length > 0 ? (
            <div className="space-y-3">
              {popularItems.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sm font-medium text-slate-700 dark:text-slate-300">
                      {index + 1}
                    </div>
                    <span className="font-medium text-slate-900 dark:text-white">{item.name}</span>
                  </div>
                  <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800">
                    {item.count} sold
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No data yet</h3>
              <p className="text-slate-500 dark:text-slate-400">Popular items will appear here after orders are placed</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Customer Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Order Patterns</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              Peak ordering times
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
              <div className="text-center">
                <Clock className="h-12 w-12 mx-auto mb-2" />
                <p>Order pattern visualization</p>
                <p className="text-sm mt-1">(Coming soon)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Customer Retention</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              Repeat customer metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
              <div className="text-center">
                <Users className="h-12 w-12 mx-auto mb-2" />
                <p>Customer retention analytics</p>
                <p className="text-sm mt-1">(Coming soon)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
