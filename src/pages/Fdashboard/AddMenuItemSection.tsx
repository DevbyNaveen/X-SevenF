import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Switch } from '../../components/ui/switch';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { 
  Upload, 
  Image as ImageIcon,
  Plus,
  X
} from 'lucide-react';
import { MenuItem, MenuCategory, BusinessProfile } from '../../services/api';

interface AddMenuItemSectionProps {
  categories: MenuCategory[];
  menuItems: MenuItem[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  businessProfile?: BusinessProfile | null;
}

export const AddMenuItemSection = ({ categories, menuItems, setMenuItems, businessProfile }: AddMenuItemSectionProps) => {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle image removal
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !price || !categoryId) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }
    
    setIsUploading(true);
    
    try {
      let imageUrl = null;
      
      // Upload image if provided
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${businessProfile.id}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('menu_images')
          .upload(fileName, imageFile);
        
        if (uploadError) throw uploadError;
        
        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('menu_images')
          .getPublicUrl(fileName);
        
        imageUrl = publicUrl;
      }
      
      // Insert menu item
      const { data, error } = await supabase
        .from('menu_items')
        .insert([
          { 
            name,
            description,
            price: parseFloat(price),
            category_id: categoryId,
            is_available: isAvailable,
            image_url: imageUrl,
            business_id: businessProfile.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();
      
      if (error) throw error;
      
      setMenuItems(prev => [...prev, data[0]]);
      
      // Reset form
      setName('');
      setDescription('');
      setPrice('');
      setCategoryId('');
      setIsAvailable(true);
      setImageFile(null);
      setImagePreview(null);
      
      toast({
        title: 'Success',
        description: 'Menu item added successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add menu item. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add Menu Item</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Add a new item to your restaurant menu</p>
      </div>
      
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Item Details</CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            Fill in the details for your new menu item
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Item Name <span className="text-red-500">*</span>
                  </Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="e.g., Margherita Pizza"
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
                    placeholder="Describe the item ingredients and preparation"
                    className="mt-1"
                    rows={3}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Price ($) <span className="text-red-500">*</span>
                    </Label>
                    <Input 
                      id="price" 
                      type="number" 
                      step="0.01" 
                      min="0" 
                      value={price} 
                      onChange={(e) => setPrice(e.target.value)} 
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="category" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Category <span className="text-red-500">*</span>
                    </Label>
                    <Select value={categoryId} onValueChange={setCategoryId}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Available for Order
                  </Label>
                  <Switch 
                    checked={isAvailable} 
                    onCheckedChange={setIsAvailable}
                  />
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Item Image
                </Label>
                <div className="mt-1 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg h-64 flex flex-col items-center justify-center relative">
                  {imagePreview ? (
                    <>
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="max-h-full max-w-full object-contain"
                      />
                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm" 
                        className="absolute top-2 right-2 bg-white dark:bg-slate-800"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <ImageIcon className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                      <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">Upload an image for this item</p>
                      <p className="text-slate-400 dark:text-slate-500 text-xs">PNG, JPG up to 5MB</p>
                    </div>
                  )}
                  
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  {!imagePreview && (
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm" 
                      className="absolute bottom-4"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Select Image
                    </Button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isUploading}>
                {isUploading ? (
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
                    Add Menu Item
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
