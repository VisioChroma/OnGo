import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { supabase } from '../config/supabaseClient';

export default function EditProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const buttonScale = useState(new Animated.Value(1))[0];
  const [currentPhone, setCurrentPhone] = useState('');
  const [profileId, setProfileId] = useState('');

  const [formData, setFormData] = useState({
    phoneNumber: '',
    reraNumber: '',
    communityName: '',
    securityServiceNumber: '',
  });

  useEffect(() => {
    loadCurrentProfile();
  }, []);

  const loadCurrentProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.replace('/auth');
        return;
      }

      const { data, error } = await supabase
        .from('security_staff_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setProfileId(data.id);
        setCurrentPhone(data.phone_number || '');
        setFormData({
          phoneNumber: data.phone_number || '',
          reraNumber: data.rera_number || '',
          communityName: data.community_name || '',
          securityServiceNumber: data.security_service_number || '',
        });
      }
    } catch (error: any) {
      console.error('Load Profile Error:', error);
      Alert.alert('Error', 'Failed to load profile');
    }
  };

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

  const handlePhoneNumberUpdate = async () => {
    // Phone number changed, need OTP verification
    Alert.alert(
      'Verify Phone Number',
      'You need to verify your new phone number. An OTP will be sent.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send OTP',
          onPress: async () => {
            try {
              setLoading(true);
              
              const formattedPhone = formData.phoneNumber.startsWith('+') 
                ? formData.phoneNumber 
                : `+91${formData.phoneNumber}`;

              const { error } = await supabase.auth.signInWithOtp({
                phone: formattedPhone,
              });

              if (error) throw error;

              // Navigate to OTP verification with update flag
              router.push({
                pathname: '/update-phone-otp',
                params: { 
                  phone: formattedPhone,
                  profileId: profileId,
                  reraNumber: formData.reraNumber,
                  communityName: formData.communityName,
                  securityServiceNumber: formData.securityServiceNumber,
                }
              });

            } catch (error: any) {
              console.error('Send OTP Error:', error);
              Alert.alert('Error', error.message || 'Failed to send OTP');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleUpdateProfile = async () => {
    // Validation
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

    // Check if phone number changed
    if (formData.phoneNumber !== currentPhone) {
      handlePhoneNumberUpdate();
      return;
    }

    // Update without phone number change
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) throw new Error('No authenticated user found');

      const { error } = await supabase
        .from('security_staff_profiles')
        .update({
          rera_number: formData.reraNumber,
          community_name: formData.communityName,
          security_service_number: formData.securityServiceNumber,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      Alert.alert('Success', 'Profile updated successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('Update Error:', error);
      Alert.alert('Error', error.message || 'Failed to update profile');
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
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.formContainer}>
          {/* Phone Number */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[
                styles.input,
                focusedField === 'phoneNumber' && styles.inputFocused,
              ]}
              placeholder="Enter phone number"
              placeholderTextColor="#9CA3AF"
              value={formData.phoneNumber}
              onChangeText={(value) => handleInputChange('phoneNumber', value)}
              onFocus={() => setFocusedField('phoneNumber')}
              onBlur={() => setFocusedField(null)}
              keyboardType="phone-pad"
              editable={!loading}
            />
            <Text style={styles.helperText}>
              Changing phone number requires OTP verification
            </Text>
          </View>

          {/* RERA Number */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>RERA Number</Text>
            <TextInput
              style={[
                styles.input,
                focusedField === 'reraNumber' && styles.inputFocused,
              ]}
              placeholder="Enter RERA number"
              placeholderTextColor="#9CA3AF"
              value={formData.reraNumber}
              onChangeText={(value) => handleInputChange('reraNumber', value)}
              onFocus={() => setFocusedField('reraNumber')}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
          </View>

          {/* Community Name */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Community Name</Text>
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

          {/* Security Service Number */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Security Service Number</Text>
            <TextInput
              style={[
                styles.input,
                focusedField === 'securityServiceNumber' && styles.inputFocused,
              ]}
              placeholder="Security service number"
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
        </View>

        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity
            style={[styles.updateButton, loading && styles.updateButtonDisabled]}
            onPress={handleUpdateProfile}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.updateButtonText}>Update Profile</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: '#4ADE80',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  placeholder: {
    width: 60,
  },
  formContainer: {
    width: '100%',
    marginBottom: 32,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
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
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  updateButton: {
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
  updateButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});