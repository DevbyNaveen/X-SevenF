import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { reportService } from '@/services/api';

export function TestConnection() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  const testConnection = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Test a simple health check endpoint
      const response = await fetch('http://localhost:8000/health');
      
      if (response.ok) {
        const result = await response.json();
        setData(result);
        setIsConnected(true);
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (err) {
      console.error('Connection test failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to backend');
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Backend Connection Test</h2>
      
      <div className="space-y-4">
        <Button 
          onClick={testConnection}
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          {isLoading ? 'Testing...' : 'Test Connection'}
        </Button>

        {isConnected === true && (
          <div className="p-3 bg-green-50 text-green-700 rounded-md">
            ✅ Successfully connected to the backend!
            {data && (
              <pre className="mt-2 p-2 bg-white rounded text-xs overflow-auto">
                {JSON.stringify(data, null, 2)}
              </pre>
            )}
          </div>
        )}

        {isConnected === false && (
          <div className="p-3 bg-red-50 text-red-700 rounded-md">
            ❌ Failed to connect to the backend.
            {error && <p className="mt-1 text-sm">Error: {error}</p>}
            <p className="mt-2 text-sm">
              Please make sure your backend server is running on http://localhost:8000
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
