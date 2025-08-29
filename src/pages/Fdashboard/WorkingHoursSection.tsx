import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Switch } from '../../components/ui/switch';
import { Label } from '../../components/ui/label';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { Clock } from 'lucide-react';
import { WorkingHour } from '../../services/api';

interface WorkingHoursSectionProps {
  workingHours: WorkingHour[];
  setWorkingHours: React.Dispatch<React.SetStateAction<WorkingHour[]>>;
  businessProfile?: any;
}

export const WorkingHoursSection = ({ workingHours, setWorkingHours, businessProfile }: WorkingHoursSectionProps) => {
  const { toast } = useToast();
  const [editingHours, setEditingHours] = useState<WorkingHour | null>(null);
  
  // Days of the week
  const daysOfWeek = [
    { id: 'monday', name: 'Monday' },
    { id: 'tuesday', name: 'Tuesday' },
    { id: 'wednesday', name: 'Wednesday' },
    { id: 'thursday', name: 'Thursday' },
    { id: 'friday', name: 'Friday' },
    { id: 'saturday', name: 'Saturday' },
    { id: 'sunday', name: 'Sunday' }
  ];
  
  // Find or create working hours for each day
  const workingHoursByDay = daysOfWeek.map(day => {
    const hours = workingHours.find(wh => wh.day_of_week === day.id) || {
      id: null,
      day_of_week: day.id,
      is_open: true,
      open_time: '09:00',
      close_time: '17:00',
      business_id: businessProfile?.id || '',
      created_at: '',
      updated_at: ''
    };
    return { ...day, ...hours };
  });
  
  // Handle saving working hours
  const handleSaveHours = async (dayId: string, hoursData: any) => {
    try {
      let result;
      
      if (hoursData.id) {
        // Update existing hours
        const { data, error } = await supabase
          .from('working_hours')
          .update({
            ...hoursData,
            updated_at: new Date().toISOString()
          })
          .eq('id', hoursData.id)
          .select();
        
        if (error) throw error;
        result = data[0];
      } else {
        // Create new hours
        const { data, error } = await supabase
          .from('working_hours')
          .insert([{
            ...hoursData,
            business_id: businessProfile.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }])
          .select();
        
        if (error) throw error;
        result = data[0];
      }
      
      // Update state
      setWorkingHours(prev => 
        prev.map(wh => wh.day_of_week === dayId ? result : wh)
      );
      
      setEditingHours(null);
      
      toast({
        title: 'Success',
        description: 'Working hours updated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update working hours. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Handle updating closed status
  const handleUpdateClosedStatus = async (dayId: string, isClosed: boolean) => {
    const dayHours = workingHoursByDay.find(d => d.day_of_week === dayId);
    
    try {
      let result;
      
      if (dayHours.id) {
        // Update existing hours
        const { data, error } = await supabase
          .from('working_hours')
          .update({
            is_open: !isClosed,
            updated_at: new Date().toISOString()
          })
          .eq('id', dayHours.id)
          .select();
        
        if (error) throw error;
        result = data[0];
      } else {
        // Create new hours
        const { data, error } = await supabase
          .from('working_hours')
          .insert([{
            day_of_week: dayId,
            is_open: !isClosed,
            open_time: '09:00',
            close_time: '17:00',
            business_id: businessProfile?.id || '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }])
          .select();
        
        if (error) throw error;
        result = data[0];
      }
      
      // Update state
      setWorkingHours(prev => 
        prev.map(wh => wh.day_of_week === dayId ? result : wh)
      );
      
      toast({
        title: 'Success',
        description: `Hours for ${dayHours.name} updated`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to update hours for ${dayHours.name}. Please try again.`,
        variant: 'destructive',
      });
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Working Hours</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Set your restaurant's opening and closing times</p>
      </div>
      
      <div className="space-y-4">
        {workingHoursByDay.map(day => (
          <Card key={day.id} className="border-0 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">{day.name}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Closed</span>
                  <Switch 
                    checked={day.is_open} 
                    onCheckedChange={(checked) => handleUpdateClosedStatus(day.day_of_week, !checked)}
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400">Open</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {day.is_open ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-900 dark:text-white">
                      {day.open_time} - {day.close_time}
                    </span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setEditingHours(day)}
                  >
                    Edit Hours
                  </Button>
                </div>
              ) : (
                <div className="text-slate-500 dark:text-slate-400 italic">
                  Closed all day
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Edit Hours Modal */}
      {editingHours && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Edit Hours for {editingHours.day_of_week}</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                Set opening and closing times
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="openTime" className="text-sm font-medium text-slate-700 dark:text-slate-300">Open Time</Label>
                <input
                  type="time"
                  id="openTime"
                  value={editingHours.open_time}
                  onChange={(e) => setEditingHours(prev => ({ ...prev, open_time: e.target.value }))}
                  className="border border-slate-300 dark:border-slate-600 rounded-md px-3 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="closeTime" className="text-sm font-medium text-slate-700 dark:text-slate-300">Close Time</Label>
                <input
                  type="time"
                  id="closeTime"
                  value={editingHours.close_time}
                  onChange={(e) => setEditingHours(prev => ({ ...prev, close_time: e.target.value }))}
                  className="border border-slate-300 dark:border-slate-600 rounded-md px-3 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setEditingHours(null)}>
                  Cancel
                </Button>
                <Button onClick={() => handleSaveHours(editingHours.day_of_week, editingHours)}>
                  Save Hours
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
