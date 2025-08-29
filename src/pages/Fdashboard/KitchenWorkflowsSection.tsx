import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Switch } from '../../components/ui/switch';
import { Badge } from '../../components/ui/badge';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Printer, 
  Bell, 
  Zap
} from 'lucide-react';
import { Order } from '../../services/api';

interface KitchenWorkflowsSectionProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  automationSettings: Record<string, any>;
  setAutomationSettings: React.Dispatch<React.SetStateAction<Record<string, any>>>;
}

export const KitchenWorkflowsSection = ({ orders, setOrders, automationSettings, setAutomationSettings }: KitchenWorkflowsSectionProps) => {
  const { toast } = useToast();
  const [completingOrder, setCompletingOrder] = useState<string | null>(null);
  
  // Filter active orders (pending or in progress)
  const activeOrders = orders.filter(order => 
    order.status === 'pending' || order.status === 'in_progress'
  );
  
  // Calculate prep time analytics
  const completedToday = orders.filter(order => 
    order.status === 'completed' && 
    new Date(order.updated_at).toDateString() === new Date().toDateString()
  );
  
  const prepTimes = completedToday
    .map(order => {
      const created = new Date(order.created_at);
      const updated = new Date(order.updated_at);
      return (updated.getTime() - created.getTime()) / 60000; // Convert to minutes
    })
    .filter(time => time > 0);
  
  const avgPrepTime = prepTimes.length > 0 
    ? (prepTimes.reduce((sum, time) => sum + time, 0) / prepTimes.length).toFixed(1)
    : '0.0';
  
  const fastestPrepTime = prepTimes.length > 0 
    ? Math.min(...prepTimes).toFixed(1)
    : '0.0';
  
  // Handle marking order as completed
  const handleCompleteOrder = async (orderId: string) => {
    setCompletingOrder(orderId);
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({ 
          status: 'completed', 
          updated_at: new Date().toISOString() 
        })
        .eq('id', orderId)
        .select();
      
      if (error) throw error;
      
      setOrders(prev => 
        prev.map(order => 
          order.id === orderId ? { ...order, status: 'completed', updated_at: data[0].updated_at } : order
        )
      );
      
      toast({
        title: 'Success',
        description: 'Order marked as completed',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to complete order. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCompletingOrder(null);
    }
  };
  
  // Handle updating automation settings
  const handleUpdateAutomation = async (settingKey: string, value: boolean) => {
    try {
      // In a real app, this would update the settings in the database
      setAutomationSettings(prev => ({
        ...prev,
        [settingKey]: value
      }));
      
      toast({
        title: 'Success',
        description: 'Automation settings updated',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update settings. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Kitchen Workflows</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Manage kitchen order processing and automation</p>
      </div>
      
      {/* Prep Time Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Avg. Prep Time</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{avgPrepTime}m</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Fastest Prep</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{fastestPrepTime}m</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <Zap className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Completed Today</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{completedToday.length}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Active Orders */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Active Orders</CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            {activeOrders.length} orders in progress
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeOrders.length > 0 ? (
            <div className="space-y-4">
              {activeOrders
                .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
                .map(order => (
                  <div key={order.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-slate-900 dark:text-white">Order #{order.id.slice(0, 8).toUpperCase()}</h3>
                          <Badge 
                            variant="secondary" 
                            className={order.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}
                          >
                            {order.status === 'pending' ? 'Pending' : 'In Progress'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                          <span>Table {order.table_number || 'N/A'}</span>
                          <span>{order.items?.length || 0} items</span>
                          <span>
                            {new Date(order.created_at).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                      <Button 
                        onClick={() => handleCompleteOrder(order.id)}
                        disabled={completingOrder === order.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {completingOrder === order.id ? (
                          <>
                            <div className="animate-spin h-4 w-4 mr-2">
                              <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            </div>
                            Completing...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Complete
                          </>
                        )}
                      </Button>
                    </div>
                    
                    {/* Order Items Preview */}
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        {order.items?.slice(0, 3).map((item: any, index: number) => (
                          <div key={index} className="flex justify-between py-1">
                            <span>{item.quantity}x {item.name}</span>
                            <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        {order.items?.length > 3 && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                            + {order.items.length - 3} more items
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No active orders</h3>
              <p className="text-slate-500 dark:text-slate-400">New orders will appear here when received</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Workflow Automation */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Workflow Automation</CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            Configure automated kitchen workflows
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Printer className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 dark:text-white">Auto-print Tickets</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Automatically print kitchen tickets for new orders</p>
              </div>
            </div>
            <Switch 
              checked={automationSettings.auto_print_tickets || false}
              onCheckedChange={(checked) => handleUpdateAutomation('auto_print_tickets', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 dark:text-white">Priority Alerts</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Highlight rush orders and special requests</p>
              </div>
            </div>
            <Switch 
              checked={automationSettings.priority_alerts || false}
              onCheckedChange={(checked) => handleUpdateAutomation('priority_alerts', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <Zap className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 dark:text-white">Auto-complete</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Automatically complete orders after prep time</p>
              </div>
            </div>
            <Switch 
              checked={automationSettings.auto_complete || false}
              onCheckedChange={(checked) => handleUpdateAutomation('auto_complete', checked)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
