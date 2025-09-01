import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ScrollArea } from '../../components/ui/scroll-area';
import { 
  ShoppingCart, 
  LayoutGrid, 
  UtensilsCrossed, 
  Activity, 
  Clock
} from 'lucide-react';
import { DashboardData, BusinessProfile } from '../../services/api';

interface DefaultDashboardViewProps {
  data: DashboardData;
  businessProfile?: BusinessProfile | null;
  onRefresh?: () => void;
}

export const DefaultDashboardView = ({ data, businessProfile, onRefresh }: DefaultDashboardViewProps) => {
  // Calculate today's date for filtering
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Filter orders for today
  const todayOrders = data.orders.filter(order => {
    const orderDate = new Date(order.created_at);
    orderDate.setHours(0, 0, 0, 0);
    return orderDate.getTime() === today.getTime();
  });
  
  // Filter orders by type
  const dineInOrders = todayOrders.filter(order => order.order_type === 'dine-in');
  const takeoutOrders = todayOrders.filter(order => order.order_type === 'take-out');
  const deliveryOrders = todayOrders.filter(order => order.order_type === 'delivery');
  
  // Filter active orders
  const activeOrders = data.orders.filter(order => 
    order.status !== 'completed' && order.status !== 'cancelled'
  );
  
  // Filter tables by status
  const occupiedTables = data.tables.filter(table => table.is_active);
  const availableTables = data.tables.filter(table => !table.is_active);
  
  // Calculate hourly revenue
  const hourlyRevenue = Array(24).fill(0);
  todayOrders.forEach(order => {
    const hour = new Date(order.created_at).getHours();
    hourlyRevenue[hour] += order.total_amount || 0;
  });
  
  // Calculate top menu items
  const topMenuItems = data.topMenuItems || [];
  
  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {businessProfile?.name || 'Restaurant'}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Here's your live business overview for today</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-slate-500 dark:text-slate-400">Live Updates</span>
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh}>
              Refresh
            </Button>
          )}
        </div>
      </div>

      {/* Enhanced Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Orders with Split */}
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Today's Orders</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{todayOrders.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center py-3 bg-white/50 dark:bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Dine-in</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{dineInOrders.length}</p>
              </div>
              <div className="text-center py-3 bg-white/50 dark:bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Takeout</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{takeoutOrders.length}</p>
              </div>
              <div className="text-center py-3 bg-white/50 dark:bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Delivery</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{deliveryOrders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Tables Grid */}
        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Tables</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{occupiedTables.length}/{data.tables.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <LayoutGrid className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center py-3 bg-white/50 dark:bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Occupied</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{occupiedTables.length}</p>
              </div>
              <div className="text-center py-3 bg-white/50 dark:bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Available</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{availableTables.length}</p>
              </div>
              <div className="text-center py-3 bg-white/50 dark:bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Cleaning</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">0</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Card */}
        <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Revenue</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">${data.revenue ? data.revenue.toFixed(2) : '0.00'}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium text-green-600 dark:text-green-400">+12.5%</span> from yesterday
            </div>
          </CardContent>
        </Card>

        {/* Staff On Duty */}
        <Card className="border-0 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Staff On Duty</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{data.staffOnDuty || 0}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              2 chefs, 3 servers
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Orders */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Active Orders</CardTitle>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {activeOrders.length > 0 ? (
                    activeOrders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="font-medium">Order #{order.id.slice(-4)}</div>
                          <div>
                            <div className="text-sm font-medium">
                              {order.customer_name || `Table ${order.table_number || 'N/A'}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {Array.isArray(order.items) ? order.items.length : 0} items • ${(order.total_amount || 0).toFixed(2)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            className={
                              order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'preparing' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'ready' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }
                          >
                            {order.status}
                          </Badge>
                          <div className="text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No active orders
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {todayOrders.length > 0 ? (
                    todayOrders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="font-medium">Order #{order.id.slice(-4)}</div>
                          <div>
                            <div className="text-sm font-medium">
                              {order.customer_name || `Table ${order.table_number || 'N/A'}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {Array.isArray(order.items) ? order.items.length : 0} items • ${(order.total_amount || 0).toFixed(2)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            className={
                              order.status === 'completed' ? 'bg-green-100 text-green-800' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }
                          >
                            {order.status}
                          </Badge>
                          <div className="text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No recent orders
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
        
        {/* Right Column - Tables and Menu */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Table Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                <div className="grid grid-cols-2 gap-4">
                  {data.tables.length > 0 ? (
                    data.tables.slice(0, 8).map((table) => (
                      <div key={table.id} className="flex flex-col items-center p-4 border rounded-lg">
                        <div className="text-lg font-bold">Table {table.table_number}</div>
                        <div className="text-sm text-muted-foreground">{table.seats} seats</div>
                        <Badge 
                          className={`mt-2 ${table.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                          variant="secondary"
                        >
                          {table.is_active ? 'Occupied' : 'Available'}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8 text-muted-foreground">
                      No tables configured
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Popular Menu Items</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {topMenuItems.length > 0 ? (
                    topMenuItems.slice(0, 5).map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Ordered {item.count || 0} times
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No popular items yet
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
