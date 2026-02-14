import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="auth" />
      <Stack.Screen name="otp-verification" />
      <Stack.Screen name="mode-selection" />        
      <Stack.Screen name="community-resident" />   
      <Stack.Screen name="community-dashboard" /> 
       <Stack.Screen name="new-delivery-request" /> 
      <Stack.Screen name="security-staff" />  
      <Stack.Screen name="security-dashboard" />    
      <Stack.Screen name="notifications" />
      <Stack.Screen name="view-deliveries" />    
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="update-phone-otp" />
      <Stack.Screen name="home" />
    </Stack>
  );
}