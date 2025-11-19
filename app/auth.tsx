import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../config/supabaseClient';

export default function AuthScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle Phone OTP Authentication
  const handlePhoneOTP = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    setLoading(true);
    try {
      // Format phone number with country code
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+91${phoneNumber}`; // Change +91 to your country code

      const { data, error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });

      if (error) throw error;

      // Navigate to OTP verification screen
      router.push({
        pathname: '/otp-verification',
        params: { phone: formattedPhone }
      });
      
      Alert.alert('Success', 'OTP sent to your phone number');
    } catch (error: any) {
      console.error('Phone OTP Error:', error);
      Alert.alert('Error', error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Sign In
  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });

      if (error) throw error;
      
      console.log('Google Sign In initiated');
    } catch (error: any) {
      console.error('Google Sign In Error:', error);
      Alert.alert('Error', error.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  // Handle Email Sign In
  const handleEmailSignIn = async () => {
    Alert.alert('Email Sign In', 'Email authentication coming soon!');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <View style={styles.logoSection}>
          {/* TODO: REPLACE WITH YOUR ACTUAL LOGO IMAGE */}
          {/* <Image 
            source={require('../assets/images/logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          /> */}
          <Text style={styles.logoText}>OnGo</Text>
          <Text style={styles.tagline}>Always Ready, Always Moving.</Text>
        </View>

        {/* Illustration Section */}
        <View style={styles.illustrationSection}>
          
          {<Image 
            source={require('../assets/images/og.png')} 
            style={styles.illustration}
            resizeMode="contain"
          /> }
          
        </View>

        {/* Phone Input Section */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.phoneInput}
            placeholder="Enter phone number"
            placeholderTextColor="#9CA3AF"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            editable={!loading}
            maxLength={15}
          />
        </View>

        {/* Get OTP Button */}
        <TouchableOpacity
          style={[styles.otpButton, loading && styles.otpButtonDisabled]}
          onPress={handlePhoneOTP}
          disabled={loading || !phoneNumber.trim()}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.otpButtonText}>Get Otp</Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social Login Buttons */}
        <View style={styles.socialContainer}>
          {/* Google Sign In Button */}
          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleGoogleSignIn}
            disabled={loading}
            activeOpacity={0.7}
          >
           
            { <Image 
              source={require('../assets/images/googlee.png')} 
              style={styles.socialIcon}
              resizeMode="contain"
            /> }
           
          </TouchableOpacity>

          {/* Gmail/Email Sign In Button */}
          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleEmailSignIn}
            disabled={loading}
            activeOpacity={0.7}
          >
           
            {<Image 
              source={require('../assets/images/mail.png')} 
              style={styles.socialIcon}
              resizeMode="contain"
            />}
            
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 8,
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  tagline: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
  },
  illustrationSection: {
    marginBottom: 48,
  },
  illustration: {
    width: 280,
    height: 280,
  },
  illustrationPlaceholder: {
    width: 280,
    height: 280,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    maxWidth: 384,
    marginBottom: 16,
  },
  phoneInput: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    fontSize: 16,
    color: '#1F2937',
    textAlign: 'center',
  },
  otpButton: {
    width: '100%',
    maxWidth: 384,
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  otpButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  otpButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 384,
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D1D5DB',
  },
  dividerText: {
    paddingHorizontal: 16,
    color: '#6B7280',
    fontSize: 14,
  },
  socialContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  socialButton: {
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: '#BBF7D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIcon: {
    width: 32,
    height: 32,
  },
  iconPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4ADE80',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});