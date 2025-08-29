import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { 
  RotateCcw, 
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Table } from '../../services/api';

interface TableOperationsSectionProps {
  tables: Table[];
  setTables: React.Dispatch<React.SetStateAction<Table[]>>;
  businessProfile?: any;
}

export const TableOperationsSection = ({ tables, setTables, businessProfile }: TableOperationsSectionProps) => {
  const { toast } = useToast();
  const [selectedTable, setSelectedTable] = useState('');
  const [operation, setOperation] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Handle table operation
  const handleOperation = async () => {
    if (!selectedTable || !operation) {
      toast({
        title: 'Error',
        description: 'Please select a table and operation',
        variant: 'destructive',
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      let result;
      
      switch (operation) {
        case 'clean':
          // Mark table as cleaning
          result = await supabase
            .from('tables')
            .update({ 
              status: 'cleaning', 
              updated_at: new Date().toISOString() 
            })
            .eq('id', selectedTable)
            .select();
          break;
        
        case 'available':
          // Mark table as available
          result = await supabase
            .from('tables')
            .update({ 
              status: 'available', 
              updated_at: new Date().toISOString() 
            })
            .eq('id', selectedTable)
            .select();
          break;
        
        case 'maintenance':
          // Mark table as maintenance
          result = await supabase
            .from('tables')
            .update({ 
              status: 'maintenance', 
              updated_at: new Date().toISOString() 
            })
            .eq('id', selectedTable)
            .select();
          break;
        
        default:
          throw new Error('Invalid operation');
      }
      
      if (result?.error) throw result.error;
      
      // Update local state
      setTables(prev => 
        prev.map(table => 
          table.id === selectedTable 
            ? { ...table, status: result.data[0].status, updated_at: result.data[0].updated_at }
            : table
        )
      );
      
      // Reset form
      setSelectedTable('');
      setOperation('');
      
      toast({
        title: 'Success',
        description: `Table status updated successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update table status. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Get status badge variant
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'available': return 'default';
      case 'occupied': return 'destructive';
      case 'reserved': return 'secondary';
      case 'cleaning': return 'outline';
      case 'maintenance': return 'destructive';
      default: return 'default';
    }
  };
  
  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4" />;
      case 'occupied': return <XCircle className="h-4 w-4" />;
      case 'reserved': return <AlertTriangle className="h-4 w-4" />;
      case 'cleaning': return <RotateCcw className="h-4 w-4" />;
      case 'maintenance': return <AlertTriangle className="h-4 w-4" />;
      default: return null;
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Table Operations</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Manage table statuses and operations</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Update Table Status</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                Change the operational status of a specific table
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="table" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Select Table <span className="text-red-500">*</span>
                    </Label>
                    <Select value={selectedTable} onValueChange={setSelectedTable}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select a table" />
                      </SelectTrigger>
                      <SelectContent>
                        {tables.map(table => (
                          <SelectItem key={table.id} value={table.id}>
                            Table {table.table_number} (Currently {table.status || 'unknown'})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="operation" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Operation <span className="text-red-500">*</span>
                    </Label>
                    <Select value={operation} onValueChange={setOperation}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select operation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clean">Mark as Cleaning</SelectItem>
                        <SelectItem value="available">Mark as Available</SelectItem>
                        <SelectItem value="maintenance">Mark for Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button 
                    onClick={handleOperation}
                    disabled={isProcessing || !selectedTable || !operation}
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2">
                          <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        </div>
                        Updating...
                      </>
                    ) : (
                      <>
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Update Status
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card className="border-0 shadow-sm bg-slate-50 dark:bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Status Guide</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                Table status meanings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Available</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Ready for new customers</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Occupied</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Currently in use</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <RotateCcw className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Cleaning</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Being cleaned between uses</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Maintenance</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Out of service for repairs</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* All Tables Status */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">All Tables</CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            Current status of all tables
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tables.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tables
                .sort((a, b) => a.table_number.localeCompare(b.table_number))
                .map(table => (
                  <div key={table.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-slate-900 dark:text-white">Table {table.table_number}</h3>
                      <Badge 
                        variant={getStatusVariant(table.status)}
                        className="flex items-center gap-1"
                      >
                        {getStatusIcon(table.status)}
                        {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      <p>Capacity: {table.seats || table.capacity || 0} guests</p>
                      <p className="mt-1">Last updated: {new Date(table.updated_at).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No tables found</h3>
              <p className="text-slate-500 dark:text-slate-400">Add tables to your restaurant to manage them here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
