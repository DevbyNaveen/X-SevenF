import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Switch } from '../../components/ui/switch';
import { Badge } from '../../components/ui/badge';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Upload, 
  Eye, 
  EyeOff, 
  Image as ImageIcon,
  FileText
} from 'lucide-react';
import { MenuItem, MenuCategory } from '../../services/api';

interface MenuManagementSectionProps {
  menuItems: MenuItem[];
  categories: MenuCategory[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  setCategories: React.Dispatch<React.SetStateAction<MenuCategory[]>>;
  businessProfile?: any;
}

export const MenuManagementSection = ({ menuItems, categories, setMenuItems, setCategories, businessProfile }: MenuManagementSectionProps) => {
  const { toast } = useToast();
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // Filter menu items by category
  const menuItemsByCategory = categories.map(category => ({
    ...category,
    items: menuItems.filter(item => item.category_id === category.id)
  }));
  
  // Handle adding a new category
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast({
        title: 'Error',
        description: 'Category name is required',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('menu_categories')
        .insert([
          { 
            name: newCategoryName, 
            business_id: businessProfile.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();
      
      if (error) throw error;
      
      setCategories(prev => [...prev, data[0]]);
      setNewCategoryName('');
      setIsAddingCategory(false);
      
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
    }
  };
  
  // Handle deleting a category
  const handleDeleteCategory = async (categoryId: string) => {
    try {
      // First, delete all menu items in this category
      const { error: itemsError } = await supabase
        .from('menu_items')
        .delete()
        .eq('category_id', categoryId);
      
      if (itemsError) throw itemsError;
      
      // Then delete the category
      const { error: categoryError } = await supabase
        .from('menu_categories')
        .delete()
        .eq('id', categoryId);
      
      if (categoryError) throw categoryError;
      
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
      setMenuItems(prev => prev.filter(item => item.category_id !== categoryId));
      
      toast({
        title: 'Success',
        description: 'Category and all associated items deleted',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete category. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Handle updating menu item availability
  const handleUpdateAvailability = async (itemId: string, isAvailable: boolean) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ is_available: isAvailable, updated_at: new Date().toISOString() })
        .eq('id', itemId);
      
      if (error) throw error;
      
      setMenuItems(prev => 
        prev.map(item => 
          item.id === itemId ? { ...item, is_available: isAvailable } : item
        )
      );
      
      toast({
        title: 'Success',
        description: `Item marked as ${isAvailable ? 'available' : 'unavailable'}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update availability. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Handle deleting a menu item
  const handleDeleteMenuItem = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemId);
      
      if (error) throw error;
      
      setMenuItems(prev => prev.filter(item => item.id !== itemId));
      
      toast({
        title: 'Success',
        description: 'Menu item deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete menu item. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Menu Management</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Organize your menu items and categories</p>
        </div>
        <Button onClick={() => setIsAddingCategory(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>
      
      {/* Add Category Form */}
      {isAddingCategory && (
        <Card className="border-0 bg-slate-50 dark:bg-slate-800/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Add New Category</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">Create a new menu category</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="categoryName" className="text-sm font-medium text-slate-700 dark:text-slate-300">Category Name</Label>
              <Input 
                id="categoryName" 
                value={newCategoryName} 
                onChange={(e) => setNewCategoryName(e.target.value)} 
                placeholder="e.g., Appetizers, Main Courses"
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsAddingCategory(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddCategory}>
                Add Category
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Menu Categories and Items */}
      <div className="space-y-6">
        {menuItemsByCategory.map(category => (
          <Card key={category.id} className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">{category.name}</CardTitle>
                  <CardDescription className="text-slate-500 dark:text-slate-400">
                    {category.items.length} items
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDeleteCategory(category.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {category.items.length > 0 ? (
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  {category.items.map(item => (
                    <div key={item.id} className="p-6 flex items-start gap-4">
                      <div className="flex-shrink-0 w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                        {item.image_url ? (
                          <img 
                            src={item.image_url} 
                            alt={item.name} 
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <ImageIcon className="h-6 w-6 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium text-slate-900 dark:text-white">{item.name}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {item.description}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="secondary">${item.price.toFixed(2)}</Badge>
                              <Badge 
                                variant={item.is_available ? "default" : "secondary"}
                                className={item.is_available ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}
                              >
                                {item.is_available ? 'Available' : 'Unavailable'}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleUpdateAvailability(item.id, !item.is_available)}
                            >
                              {item.is_available ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleDeleteMenuItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No items in this category</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Add menu items to see them here</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        
        {categories.length === 0 && (
          <Card className="border-0 shadow-sm text-center py-12">
            <CardContent>
              <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No categories yet</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-4">Create your first category to get started</p>
              <Button onClick={() => setIsAddingCategory(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
