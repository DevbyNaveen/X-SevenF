import { supabase } from './integrations/supabase/client';

async function testApiAccess() {
  console.log('Testing API access...');
  
  // Get current session
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return;
  }
  
  if (!session) {
    console.log('No active session found');
    return;
  }
  
  console.log('Session found, testing API access...');
  
  // Test API access with the session token
  const token = session.access_token;
  
  try {
    const response = await fetch('http://localhost:8000/api/v1/dashboard/overview', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('API Response Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('API Response Data:', data);
    } else {
      const errorText = await response.text();
      console.log('API Error Response:', errorText);
    }
  } catch (error) {
    console.error('API Request Error:', error);
  }
}

testApiAccess();
