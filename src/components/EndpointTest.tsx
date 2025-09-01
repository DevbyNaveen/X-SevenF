import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { apiService } from '@/lib/api';

export function EndpointTest() {
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);

  const testAllEndpoints = async () => {
    setIsLoading(true);
    const results: Record<string, any> = {};
    
    try {
      // Test health check
      results.health = await apiService.healthCheck();
      
      // Test business profile endpoint (requires user ID)
      try {
        const mockUserId = 'test-user-id';
        results.businessProfile = await apiService.getBusinessProfile(mockUserId);
      } catch (error) {
        results.businessProfile = { error: error instanceof Error ? error.message : 'Failed to fetch business profile' };
      }
      
      // Test dashboard endpoint (requires business ID)
      try {
        const mockBusinessId = '1';
        results.dashboard = await apiService.getDashboardData(mockBusinessId);
      } catch (error) {
        results.dashboard = { error: error instanceof Error ? error.message : 'Failed to fetch dashboard data' };
      }
      
    } catch (error) {
      results.general = { error: error instanceof Error ? error.message : 'Test failed' };
    } finally {
      setTestResults(results);
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Endpoint Structure Test</h2>
      
      <div className="space-y-4">
        <Button 
          onClick={testAllEndpoints}
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          {isLoading ? 'Testing...' : 'Test Endpoints'}
        </Button>

        <div className="space-y-2">
          {Object.entries(testResults).map(([endpoint, result]) => (
            <div key={endpoint} className="p-2 border rounded">
              <h3 className="font-medium">{endpoint}</h3>
              <pre className="text-xs overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
