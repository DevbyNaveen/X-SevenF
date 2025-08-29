import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { 
  ShoppingCart, 
  LayoutGrid, 
  UtensilsCrossed, 
  Activity, 
  Clock
} from 'lucide-react';
import { Order, Table, MenuItem } from '../../services/api';

interface DefaultDashboardViewProps {
  orders: Order[];
  tables: Table[];
  menuItems: MenuItem[];
  businessProfile?: any;
}

export const DefaultDashboardView = ({ orders, tables, menuItems, businessProfile }: DefaultDashboardViewProps) => {
  // Filter orders for today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayOrders = orders.filter(order => {
    const orderDate = new Date(order.created_at);
    orderDate.setHours(0, 0, 0, 0);
    return orderDate.getTime() === today.getTime();
  });
  
  // Filter orders by type
  const dineInOrders = todayOrders.filter(order => order.order_type === 'dine-in');
  const takeoutOrders = todayOrders.filter(order => order.order_type === 'take_out');
  const deliveryOrders = todayOrders.filter(order => order.order_type === 'delivery');
  
  // Filter tables by status
  const occupiedTables = tables.filter(table => table.status === 'occupied');
  const availableTables = tables.filter(table => table.status === 'available');
  
  // Calculate hourly revenue
  const hourlyRevenue = Array(24).fill(0);
  todayOrders.forEach(order => {
    const hour = new Date(order.created_at).getHours();
    hourlyRevenue[hour] += order.total_amount;
  });
  
  // Calculate top menu items
  const topMenuItems = menuItems
    .map(item => {
      const count = todayOrders
        .flatMap(order => order.items || [])
        .filter(orderItem => orderItem.menu_item_id === item.id)
        .length;
      return { ...item, count };
    })
    .filter(item => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  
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
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{occupiedTables.length}/{tables.length}</p>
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
                <p className="text-lg font-bold text-slate-900 dark:text-white">0</p> {/* No cleaning status in tables table */}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items with Low Stock Alerts */}
        <Card className="border-0 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Menu Items</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{menuItems.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <UtensilsCrossed className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Available</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {menuItems.filter(item => item.is_available).length}
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                <div 
                  className="bg-green-500 h-1.5 rounded-full" 
                  style={{ width: `${(menuItems.filter(item => item.is_available).length / menuItems.length) * 100}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-slate-500 dark:text-slate-400">Low Stock</span>
                <span className="font-medium text-amber-600 dark:text-amber-400">{menuItems.filter(item => !item.is_available).length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Revenue with Hourly Breakdown */}
        <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Today's Revenue</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  ${todayOrders.reduce((sum, order) => sum + order.total_amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <svg className="h-6 w-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2-3-.895-3-2-1.343-2-3-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                </svg>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Peak Hour</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {hourlyRevenue.indexOf(Math.max(...hourlyRevenue))}:00
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Avg. Order Value</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  ${todayOrders.length > 0 ? (todayOrders.reduce((sum, order) => sum + order.total_amount, 0) / todayOrders.length).toFixed(2) : '0.00'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="border-b border-slate-200/50 dark:border-slate-700/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Live Activity Feed</CardTitle>
                <CardDescription className="text-slate-500 dark:text-slate-400">Real-time updates from your restaurant</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-slate-500 dark:text-slate-400">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Real-time order activities */}
              {todayOrders.length > 0 ? (
                todayOrders.slice(0, 8).map((order, index) => (
                  <div key={order.id} className="flex items-start justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">New Order #{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {new Date(order.created_at).toLocaleTimeString('en-US', { 
                            hour: '2-digit', 
                            minute: '2-digit',
                            hour12: true 
                          })} • ${order.total_amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <Badge 
                      variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'outline'}
                      className={order.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {order.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium text-foreground mb-2">No recent activity</p>
                  <p className="text-sm text-muted-foreground">
                    Order activities will appear here as they happen.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Quick Actions */}
        <div className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Quick Actions</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">Common tasks at your fingertips</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Mark Order Ready
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <UtensilsCrossed className="h-4 w-4 mr-2" />
                Update Availability
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <LayoutGrid className="h-4 w-4 mr-2" />
                Assign Table
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Clock className="h-4 w-4 mr-2" />
                Send Kitchen Alert
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Generate Report
              </Button>
            </CardContent>
          </Card>
          
          {/* Top Menu Items */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Top Items Today</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">Bestselling menu items</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {topMenuItems.length > 0 ? (
                <div className="space-y-3">
                  {topMenuItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">{item.name}</span>
                      </div>
                      <Badge variant="secondary">{item.count} sold</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No sales yet today</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
