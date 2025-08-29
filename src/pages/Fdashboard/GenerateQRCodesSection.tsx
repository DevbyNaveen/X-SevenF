import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useToast } from '../../hooks/use-toast';
import { 
  QrCode, 
  Download, 
  Printer,
  Copy,
  Check
} from 'lucide-react';
import QRCode from 'qrcode';

interface GenerateQRCodesSectionProps {
}

export const GenerateQRCodesSection = ({}: GenerateQRCodesSectionProps) => {
  const { toast } = useToast();
  const [tableNumber, setTableNumber] = useState('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrCodeRef = useRef<HTMLDivElement>(null);
  
  // Generate QR code for table
  const generateQRCode = async () => {
    if (!tableNumber.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a table number',
        variant: 'destructive',
      });
      return;
    }
    
    setIsGenerating(true);
    
    try {
      // Create URL for ordering at this table
      const businessId = 'default';
      const orderUrl = `${window.location.origin}/order?business=${businessId}&table=${tableNumber}`;
      
      // Generate QR code
      const dataUrl = await QRCode.toDataURL(orderUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });
      
      setQrCodeDataUrl(dataUrl);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate QR code. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  // Download QR code
  const downloadQRCode = () => {
    if (!qrCodeDataUrl) return;
    
    const link = document.createElement('a');
    link.href = qrCodeDataUrl;
    link.download = `table-${tableNumber}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Copy URL to clipboard
  const copyToClipboard = async () => {
    const businessId = 'default';
    const orderUrl = `${window.location.origin}/order?business=${businessId}&table=${tableNumber}`;
    
    try {
      await navigator.clipboard.writeText(orderUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      toast({
        title: 'Success',
        description: 'Order URL copied to clipboard',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to copy URL. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  // Print QR code
  const printQRCode = () => {
    if (!qrCodeRef.current) return;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Table ${tableNumber} QR Code</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                text-align: center; 
                padding: 20px; 
              }
              .qr-container { 
                display: inline-block; 
                border: 1px solid #ddd; 
                padding: 20px; 
                border-radius: 8px; 
              }
              .table-number { 
                font-size: 24px; 
                font-weight: bold; 
                margin-bottom: 10px; 
              }
              .business-name { 
                font-size: 18px; 
                color: #666; 
                margin-bottom: 20px; 
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <div class="table-number">Table ${tableNumber}</div>
              <div class="business-name">Default Business</div>
              ${qrCodeRef.current.innerHTML}
              <div style="margin-top: 15px; font-size: 14px; color: #666;">
                Scan to order directly at this table
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Generate QR Codes</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Create QR codes for table ordering</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Generate New QR Code</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              Create a QR code for a specific table
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <Label htmlFor="tableNumber" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Table Number <span className="text-red-500">*</span>
                </Label>
                <Input 
                  id="tableNumber" 
                  type="number" 
                  min="1" 
                  value={tableNumber} 
                  onChange={(e) => setTableNumber(e.target.value)} 
                  placeholder="Enter table number"
                  className="mt-1"
                />
              </div>
              
              <Button 
                onClick={generateQRCode} 
                disabled={isGenerating || !tableNumber.trim()}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin h-4 w-4 mr-2">
                      <svg className="h-full w-full" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </div>
                    Generating...
                  </>
                ) : (
                  <>
                    <QrCode className="h-4 w-4 mr-2" />
                    Generate QR Code
                  </>
                )}
              </Button>
              
              {qrCodeDataUrl && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <h3 className="font-medium text-slate-900 dark:text-white mb-3">Generated QR Code</h3>
                  <div className="flex flex-col items-center">
                    <div 
                      ref={qrCodeRef}
                      className="p-4 bg-white rounded-lg border border-slate-200 dark:border-slate-700 inline-block"
                      dangerouslySetInnerHTML={{ __html: `<img src="${qrCodeDataUrl}" alt="Table ${tableNumber} QR Code" class="w-48 h-48" />` }}
                    />
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Table {tableNumber}</p>
                    
                    <div className="flex gap-3 mt-4">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={downloadQRCode}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={printQRCode}
                      >
                        <Printer className="h-4 w-4 mr-2" />
                        Print
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={copyToClipboard}
                      >
                        {copied ? (
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4 mr-2" />
                        )}
                        {copied ? 'Copied!' : 'Copy URL'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-sm bg-slate-50 dark:bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">How to Use QR Codes</CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400">
              Instructions for implementing table ordering
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Generate QR Codes</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Create a unique QR code for each table in your restaurant.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Display at Tables</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Print and place the QR codes on each table for customers to scan.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">Order Directly</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Customers scan the QR code to access the digital menu and place orders directly.
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-medium text-slate-900 dark:text-white mb-2">Benefits</h3>
                <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Reduce wait times and improve customer experience</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Decrease order errors with digital menus</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Enable contactless ordering for safety</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Save on printing costs for physical menus</span>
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
