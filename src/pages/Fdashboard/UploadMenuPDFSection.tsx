import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { 
  Upload, 
  FileText, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface UploadMenuPDFSectionProps {
}

export const UploadMenuPDFSection = ({}: UploadMenuPDFSectionProps) => {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      // Check if file is PDF
      if (selectedFile.type !== 'application/pdf') {
        toast({
          title: 'Error',
          description: 'Please upload a PDF file',
          variant: 'destructive',
        });
        return;
      }
      
      // Check file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: 'Error',
          description: 'File size must be less than 10MB',
          variant: 'destructive',
        });
        return;
      }
      
      setFile(selectedFile);
      setUploadStatus('idle');
    }
  };
  
  // Handle file upload
  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setUploadStatus('idle');
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('menu_pdfs')
        .upload(fileName, file);
      
      if (uploadError) throw uploadError;
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('menu_pdfs')
        .getPublicUrl(fileName);
      
      // Update business profile with PDF URL
      const { error: updateError } = await supabase
        .from('businesses')
        .update({ 
          menu_pdf_url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', 'test-business-id');
      
      if (updateError) throw updateError;
      
      setUploadStatus('success');
      setFile(null);
      
      toast({
        title: 'Success',
        description: 'Menu PDF uploaded successfully',
      });
    } catch (error) {
      setUploadStatus('error');
      toast({
        title: 'Error',
        description: 'Failed to upload menu PDF. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Upload Menu PDF</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Upload your complete menu as a PDF document</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Upload PDF</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              Upload your restaurant menu as a PDF file
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center">
              <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              
              {file ? (
                <div>
                  <p className="font-medium text-slate-900 dark:text-white mb-1">{file.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => setFile(null)}
                    >
                      Remove
                    </Button>
                    <Button 
                      onClick={handleUpload}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <>
                          <div className="animate-spin h-4 w-4 mr-2">
                            <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                          </div>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Upload PDF
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-medium text-slate-900 dark:text-white mb-1">Drag and drop your PDF here</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">or click to browse files</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    PDF files only, max 10MB
                  </p>
                  
                  <input 
                    type="file" 
                    accept="application/pdf" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  <Button 
                    variant="outline" 
                    className="mt-4 relative overflow-hidden"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Select PDF
                  </Button>
                </div>
              )}
            </div>
            
            {uploadStatus === 'success' && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm font-medium text-green-800 dark:text-green-200">Upload successful!</p>
                  <p className="text-xs text-green-700 dark:text-green-300">Your menu PDF has been uploaded</p>
                </div>
              </div>
            )}
            
            {uploadStatus === 'error' && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                <div>
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">Upload failed</p>
                  <p className="text-xs text-red-700 dark:text-red-300">Please try again</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-sm bg-slate-50 dark:bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Instructions</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              How to prepare your menu PDF
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Design Your Menu</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Create a visually appealing menu layout with all your items, prices, and descriptions.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Export as PDF</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Save or export your menu as a high-quality PDF file.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Upload</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Upload the PDF using the form on the left. Customers will be able to download it.
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-medium text-slate-900 dark:text-white mb-2">Tips for a Great Menu</h3>
                <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Use high-resolution images if including them</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Ensure text is readable on mobile devices</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Include allergen information if applicable</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Keep file size under 10MB for faster loading</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
