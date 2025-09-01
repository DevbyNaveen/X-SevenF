import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { Plus } from 'lucide-react';
import { MenuCategory, BusinessProfile } from '../../services/api';

interface AddCategorySectionProps {
  categories: MenuCategory[];
  setCategories: React.Dispatch<React.SetStateAction<MenuCategory[]>>;
  businessProfile?: BusinessProfile | null;
}

export const AddCategorySection = ({ categories, setCategories, businessProfile }: AddCategorySectionProps) => {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        title: 'Error',
        description: 'Category name is required',
        variant: 'destructive',
      });
      return;
    }
    
    setIsAdding(true);
    
    try {
      const { data, error } = await supabase
        .from('menu_categories')
        .insert([
          { 
            name,
            description: description || null,
            business_id: businessProfile?.id || '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();
      
      if (error) throw error;
      
      setCategories(prev => [...prev, data[0]]);
      
      // Reset form
      setName('');
      setDescription('');
      
      toast({
        title: 'Success',
        description: 'Category added successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add category. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsAdding(false);
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add Category</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Create a new menu category for organizing items</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Category Details</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                Fill in the details for your new category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Category Name <span className="text-red-500">*</span>
                  </Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="e.g., Appetizers, Main Courses, Desserts"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Description
                  </Label>
                  <Textarea 
                    id="description" 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    placeholder="Describe this category (optional)"
                    className="mt-1"
                    rows={3}
                  />
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isAdding}>
                    {isAdding ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2">
                          <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        </div>
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Category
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
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Existing Categories</CardTitle>
              <CardDescription className="text-slate-500 dark:text-slate-400">
                {categories.length} categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              {categories.length > 0 ? (
                <div className="space-y-3">
                  {categories.map(category => (
                    <div key={category.id} className="p-3 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
                      <h3 className="font-medium text-slate-900 dark:text-white">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          {category.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-slate-400 mb-2">No categories yet</div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Add your first category to get started
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
