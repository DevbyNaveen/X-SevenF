import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { useToast } from '../../hooks/use-toast';
import { 
  Calendar, 
  Clock, 
  User,
  Plus,
  Trash2
} from 'lucide-react';

interface CreateStaffScheduleSectionProps {
}

export const CreateStaffScheduleSection = ({}: CreateStaffScheduleSectionProps) => {
  const { toast } = useToast();
  const [staffName, setStaffName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [role, setRole] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [schedules, setSchedules] = useState<Array<{id: string; staffName: string; date: string; startTime: string; endTime: string; role: string}>>([
    // Sample data for demonstration
    {
      id: '1',
      staffName: 'John Smith',
      date: '2023-06-15',
      startTime: '09:00',
      endTime: '17:00',
      role: 'Chef'
    },
    {
      id: '2',
      staffName: 'Sarah Johnson',
      date: '2023-06-15',
      startTime: '12:00',
      endTime: '20:00',
      role: 'Server'
    }
  ]);
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!staffName.trim() || !date || !startTime || !endTime || !role) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }
    
    setIsCreating(true);
    
    try {
      // In a real implementation, you would save this to your database
      // For this example, we'll just add to the local state
      
      const newSchedule = {
        id: Date.now().toString(),
        staffName,
        date,
        startTime,
        endTime,
        role
      };
      
      setSchedules(prev => [...prev, newSchedule]);
      
      // Reset form
      setStaffName('');
      setDate('');
      setStartTime('');
      setEndTime('');
      setRole('');
      
      toast({
        title: 'Success',
        description: 'Schedule created successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create schedule. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };
  
  // Handle deleting a schedule
  const handleDeleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(schedule => schedule.id !== id));
    toast({
      title: 'Success',
      description: 'Schedule deleted successfully',
    });
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Staff Scheduling</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Create and manage staff work schedules</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Create New Schedule</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                Add a new staff member's work schedule
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="staffName" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Staff Name <span className="text-red-500">*</span>
                    </Label>
                    <div className="mt-1 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-slate-400" />
                      </div>
                      <Input 
                        id="staffName" 
                        value={staffName} 
                        onChange={(e) => setStaffName(e.target.value)} 
                        placeholder="Enter staff member name"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="role" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Role <span className="text-red-500">*</span>
                    </Label>
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="chef">Chef</SelectItem>
                        <SelectItem value="server">Server</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="bartender">Bartender</SelectItem>
                        <SelectItem value="host">Host</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="date" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Date <span className="text-red-500">*</span>
                    </Label>
                    <div className="mt-1 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="h-4 w-4 text-slate-400" />
                      </div>
                      <Input 
                        id="date" 
                        type="date" 
                        value={date} 
                        onChange={(e) => setDate(e.target.value)} 
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startTime" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Start Time <span className="text-red-500">*</span>
                      </Label>
                      <div className="mt-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Clock className="h-4 w-4 text-slate-400" />
                        </div>
                        <Input 
                          id="startTime" 
                          type="time" 
                          value={startTime} 
                          onChange={(e) => setStartTime(e.target.value)} 
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="endTime" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        End Time <span className="text-red-500">*</span>
                      </Label>
                      <div className="mt-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Clock className="h-4 w-4 text-slate-400" />
                        </div>
                        <Input 
                          id="endTime" 
                          type="time" 
                          value={endTime} 
                          onChange={(e) => setEndTime(e.target.value)} 
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isCreating}>
                    {isCreating ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2">
                          <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        </div>
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Schedule
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card className="border-0 shadow-sm bg-slate-50 dark:bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Schedule Tips</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                Best practices for staff scheduling
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">1</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Balance Workload</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Distribute shifts evenly among staff to prevent burnout.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">2</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Consider Peak Hours</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Schedule more staff during busy periods like lunch and dinner rushes.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">3</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">Plan for Coverage</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Ensure all roles are covered and have backup staff for absences.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Upcoming Schedules */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming Schedules</CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            {schedules.length} scheduled shifts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {schedules.length > 0 ? (
            <div className="space-y-4">
              {schedules
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .map(schedule => (
                  <div key={schedule.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-slate-900 dark:text-white">{schedule.staffName}</h3>
                        <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-700 dark:text-slate-300">
                          {schedule.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                        <span>{new Date(schedule.date).toLocaleDateString()}</span>
                        <span>{schedule.startTime} - {schedule.endTime}</span>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleDeleteSchedule(schedule.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No schedules yet</h3>
              <p className="text-slate-500 dark:text-slate-400">Create your first staff schedule to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
