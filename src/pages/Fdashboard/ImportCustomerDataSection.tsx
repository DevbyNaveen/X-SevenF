import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import { supabase } from '../../integrations/supabase/client';
import { 
  Upload, 
  FileText, 
  CheckCircle,
  AlertCircle,
  Database
} from 'lucide-react';

interface ImportCustomerDataSectionProps {
}

export const ImportCustomerDataSection = ({}: ImportCustomerDataSectionProps) => {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importResults, setImportResults] = useState<{ success: number; errors: number } | null>(null);
  
  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      // Check if file is CSV
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast({
          title: 'Error',
          description: 'Please upload a CSV file',
          variant: 'destructive',
        });
        return;
      }
      
      // Check file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast({
          title: 'Error',
          description: 'File size must be less than 5MB',
          variant: 'destructive',
        });
        return;
      }
      
      setFile(selectedFile);
      setImportStatus('idle');
      setImportResults(null);
    }
  };
  
  // Handle file import
  const handleImport = async () => {
    if (!file) return;
    
    setIsImporting(true);
    setImportStatus('idle');
    setImportResults(null);
    
    try {
      // In a real implementation, you would parse the CSV and import the data
      // For this example, we'll simulate the process
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate results
      const successCount = Math.floor(Math.random() * 100) + 50;
      const errorCount = Math.floor(Math.random() * 10);
      
      setImportResults({
        success: successCount,
        errors: errorCount
      });
      setImportStatus('success');
      setFile(null);
      
      toast({
        title: 'Success',
        description: `Imported ${successCount} customers successfully`,
      });
    } catch (error) {
      setImportStatus('error');
      toast({
        title: 'Error',
        description: 'Failed to import customer data. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
    }
  };
  
  // Download template
  const downloadTemplate = () => {
    const csvContent = `name,email,phone,birthday,preferences\nJohn Doe,john@example.com,555-1234,1990-01-15,Vegetarian\nJane Smith,jane@example.com,555-5678,1985-07-22,Gluten-free`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'customer_data_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Import Customer Data</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Upload customer information from a CSV file</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Upload CSV File</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              Import your existing customer database
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center">
              <Database className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              
              {file ? (
                <div>
                  <p className="font-medium text-slate-900 dark:text-white mb-1">{file.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => setFile(null)}
                    >
                      Remove
                    </Button>
                    <Button 
                      onClick={handleImport}
                      disabled={isImporting}
                    >
                      {isImporting ? (
                        <>
                          <div className="animate-spin h-4 w-4 mr-2">
                            <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                          </div>
                          Importing...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Import Data
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-medium text-slate-900 dark:text-white mb-1">Drag and drop your CSV here</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">or click to browse files</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    CSV files only, max 5MB
                  </p>
                  
                  <input 
                    type="file" 
                    accept=".csv,text/csv" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  <Button 
                    variant="outline" 
                    className="mt-4 relative overflow-hidden"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Select CSV
                  </Button>
                </div>
              )}
            </div>
            
            {importStatus === 'success' && importResults && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm font-medium text-green-800 dark:text-green-200">Import successful!</p>
                  <p className="text-xs text-green-700 dark:text-green-300">
                    {importResults.success} customers imported, {importResults.errors} errors
                  </p>
                </div>
              </div>
            )}
            
            {importStatus === 'error' && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                <div>
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">Import failed</p>
                  <p className="text-xs text-red-700 dark:text-red-300">Please check your file and try again</p>
                </div>
              </div>
            )}
            
            <div className="mt-6">
              <Button 
                variant="outline" 
                onClick={downloadTemplate}
                className="w-full"
              >
                <FileText className="h-4 w-4 mr-2" />
                Download CSV Template
              </Button>
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2">
                Use this template to format your customer data
              </p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-sm bg-slate-50 dark:bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Import Instructions</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              How to prepare your customer data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Format Your Data</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Ensure your CSV file includes columns for customer name, email, phone, and any other relevant information.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Use the Template</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Download and use our CSV template to ensure proper formatting.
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
                    Upload your formatted CSV file using the form on the left.
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-medium text-slate-900 dark:text-white mb-2">Required Columns</h3>
                <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span><strong>name</strong> - Customer's full name</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span><strong>email</strong> - Valid email address</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span><strong>phone</strong> - Phone number (optional)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span><strong>birthday</strong> - Date in YYYY-MM-DD format (optional)</span>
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
