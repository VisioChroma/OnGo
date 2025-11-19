import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Animated,
  Image   // <-- FIXED IMPORT
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../config/supabaseClient';

export default function SecurityStaffScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const buttonScale = useState(new Animated.Value(1))[0];

  const [formData, setFormData] = useState({
    reraNumber: '',
    communityName: '',
    securityServiceNumber: '',
    location: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handleSubmit = async () => {
    if (!formData.reraNumber.trim()) {
      Alert.alert('Error', 'Please enter RERA number');
      return;
    }
    if (!formData.communityName.trim()) {
      Alert.alert('Error', 'Please enter community name');
      return;
    }
    if (!formData.securityServiceNumber.trim()) {
      Alert.alert('Error', 'Please enter security service number');
      return;
    }
    if (!formData.location.trim()) {
      Alert.alert('Error', 'Please enter location');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No authenticated user found');

      const { data, error } = await supabase
        .from('security_staff_profiles')
        .insert([
          {
            user_id: user.id,
            phone_number: user.phone,
            rera_number: formData.reraNumber,
            community_name: formData.communityName,
            security_service_number: formData.securityServiceNumber,
            location: formData.location,
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (error) throw error;

      Alert.alert('Success', 'Profile registered successfully!', [
        {
          text: 'OK',
          onPress: () => router.replace('/security-dashboard'),
        },
      ]);
    } catch (error: any) {
      console.error('Registration Error:', error);
      Alert.alert('Error', error.message || 'Failed to register profile');
    } finally {
      setLoading(false);
    }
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
        <View style={styles.illustrationContainer}>
          <Image
            source={require('../assets/images/form.jpg')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Complete Your Profile</Text>

        <View style={styles.formContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={[
                styles.input,
                focusedField === 'reraNumber' && styles.inputFocused,
              ]}
              placeholder="Enter your RERA number"
              placeholderTextColor="#9CA3AF"
              value={formData.reraNumber}
              onChangeText={(value) => handleInputChange('reraNumber', value)}
              onFocus={() => setFocusedField('reraNumber')}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={[
                styles.input,
                focusedField === 'communityName' && styles.inputFocused,
              ]}
              placeholder="Community name"
              placeholderTextColor="#9CA3AF"
              value={formData.communityName}
              onChangeText={(value) => handleInputChange('communityName', value)}
              onFocus={() => setFocusedField('communityName')}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={[
                styles.input,
                focusedField === 'securityServiceNumber' && styles.inputFocused,
              ]}
              placeholder="Security sevice number"
              placeholderTextColor="#9CA3AF"
              value={formData.securityServiceNumber}
              onChangeText={(value) =>
                handleInputChange('securityServiceNumber', value)
              }
              onFocus={() => setFocusedField('securityServiceNumber')}
              onBlur={() => setFocusedField(null)}
              keyboardType="phone-pad"
              editable={!loading}
            />
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={[
                styles.input,
                focusedField === 'location' && styles.inputFocused,
              ]}
              placeholder="Location"
              placeholderTextColor="#9CA3AF"
              value={formData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              onFocus={() => setFocusedField('location')}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
          </View>
        </View>

        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Submit</Text>
            )}
          </TouchableOpacity>
        </Animated.View>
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  illustration: {
    width: 280,
    height: 280,
  },
  imagePlaceholder: {
    width: 280,
    height: 280,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 32,
  },
  formContainer: {
    width: '100%',
    marginBottom: 32,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputFocused: {
    borderColor: '#4ADE80',
    backgroundColor: '#FFFFFF',
    shadowColor: '#4ADE80',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
