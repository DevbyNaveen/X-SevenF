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
  Plus, 
  Edit3, 
  Trash2, 
  QrCode,
  Users
} from 'lucide-react';
import { Table } from '../../services/api';

interface TableManagementSectionProps {
  tables: Table[];
  setTables: React.Dispatch<React.SetStateAction<Table[]>>;
  businessProfile?: any;
}

export const TableManagementSection = ({ tables, setTables, businessProfile }: TableManagementSectionProps) => {
  const { toast } = useToast();
  const [isAddingTable, setIsAddingTable] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState('2');
  
  // Handle adding a new table
  const handleAddTable = async () => {
    if (!newTableNumber.trim()) {
      toast({
        title: 'Error',
        description: 'Table number is required',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('tables')
        .insert([
          { 
            table_number: newTableNumber,
            capacity: parseInt(newTableCapacity),
            business_id: businessProfile.id,
            status: 'available',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();
      
      if (error) throw error;
      
      setTables(prev => [...prev, data[0]]);
      setNewTableNumber('');
      setIsAddingTable(false);
      
      toast({
        title: 'Success',
        description: 'Table added successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add table. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Handle updating table status
  const handleUpdateTableStatus = async (tableId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('tables')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', tableId);
      
      if (error) throw error;
      
      setTables(prev => 
        prev.map(table => 
          table.id === tableId ? { ...table, status } : table
        )
      );
      
      toast({
        title: 'Success',
        description: `Table status updated to ${status}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update table status. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Handle deleting a table
  const handleDeleteTable = async (tableId: string) => {
    try {
      const { error } = await supabase
        .from('tables')
        .delete()
        .eq('id', tableId);
      
      if (error) throw error;
      
      setTables(prev => prev.filter(table => table.id !== tableId));
      
      toast({
        title: 'Success',
        description: 'Table deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete table. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Group tables by status
  const tablesByStatus = {
    available: tables.filter(table => table.status === 'available'),
    occupied: tables.filter(table => table.status === 'occupied'),
    reserved: tables.filter(table => table.status === 'reserved')
  };
  
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Table Management</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your restaurant tables and QR codes</p>
        </div>
        <Button onClick={() => setIsAddingTable(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Table
        </Button>
      </div>
      
      {/* Add Table Form */}
      {isAddingTable && (
        <Card className="border-0 bg-slate-50 dark:bg-slate-800/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Add New Table</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">Create a new table for your restaurant</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tableNumber" className="text-sm font-medium text-slate-700 dark:text-slate-300">Table Number/Name</Label>
                <Input 
                  id="tableNumber" 
                  value={newTableNumber} 
                  onChange={(e) => setNewTableNumber(e.target.value)} 
                  placeholder="e.g., T1, Patio 5"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="tableCapacity" className="text-sm font-medium text-slate-700 dark:text-slate-300">Capacity</Label>
                <Select value={newTableCapacity} onValueChange={setNewTableCapacity}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 person</SelectItem>
                    <SelectItem value="2">2 people</SelectItem>
                    <SelectItem value="4">4 people</SelectItem>
                    <SelectItem value="6">6 people</SelectItem>
                    <SelectItem value="8">8 people</SelectItem>
                    <SelectItem value="10">10 people</SelectItem>
                    <SelectItem value="12">12 people</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsAddingTable(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddTable}>
                Add Table
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Table Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Available</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{tablesByStatus.available.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <QrCode className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Occupied</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{tablesByStatus.occupied.length}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Reserved</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{tablesByStatus.reserved.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Edit3 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Tables List */}
      <div className="space-y-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">All Tables</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              {tables.length} tables in total
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tables.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {tables.map(table => (
                  <div key={table.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-slate-900 dark:text-white">Table {table.table_number}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          {table.seats || table.capacity || 0} {table.seats === 1 || table.capacity === 1 ? 'person' : 'people'}
                        </p>
                        <Badge 
                          variant="secondary" 
                          className={`mt-2 ${table.status === 'available' ? 'bg-green-100 text-green-800' : table.status === 'occupied' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}
                        >
                          {table.status ? table.status.charAt(0).toUpperCase() + table.status.slice(1) : 'Unknown'}
                        </Badge>
                      </div>
                      <div className="flex gap-1">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleUpdateTableStatus(table.id, table.status === 'available' ? 'occupied' : 'available')}
                          disabled={!table.status}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteTable(table.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-between items-center">
                      <Button variant="outline" size="sm" className="text-xs">
                        <QrCode className="h-3 w-3 mr-1" />
                        QR Code
                      </Button>
                      <Select 
                        value={table.status} 
                        onValueChange={(value) => handleUpdateTableStatus(table.id, value)}
                      >
                        <SelectTrigger className="w-28 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="occupied">Occupied</SelectItem>
                          <SelectItem value="reserved">Reserved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <QrCode className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No tables yet</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-4">Add your first table to get started</p>
                <Button onClick={() => setIsAddingTable(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Table
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
