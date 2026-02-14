import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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

export default function CommunityResidentScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const buttonScale = useState(new Animated.Value(1))[0];

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    communityName: '',
    blockName: '',
    flatNumber: '',
  });

  // Dropdown options - Replace with your actual communities and blocks
  const [communities] = useState([
    'Select Community',
    'Green Valley Apartments',
    'Sunrise Complex',
    'Royal Gardens',
    'Palm Heights',
  ]);

  const [blocks] = useState([
    'Select Block',
    'Block A',
    'Block B',
    'Block C',
    'Block D',
  ]);

  // Handle input change
  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  // Button press animation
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

  // Submit form
  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!formData.email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    if (!formData.email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (!formData.communityName || formData.communityName === 'Select Community') {
      Alert.alert('Error', 'Please select a community');
      return;
    }
    if (!formData.blockName || formData.blockName === 'Select Block') {
      Alert.alert('Error', 'Please select a block');
      return;
    }
    if (!formData.flatNumber.trim()) {
      Alert.alert('Error', 'Please enter your flat number');
      return;
    }

    setLoading(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('No authenticated user found');
      }

      // Insert community resident profile into Supabase
      const { data, error } = await supabase
        .from('community_resident_profiles')
        .insert([
          {
            user_id: user.id,
            phone_number: user.phone,
            name: formData.name,
            email: formData.email,
            community_name: formData.communityName,
            block_name: formData.blockName,
            flat_number: formData.flatNumber,
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (error) throw error;

      Alert.alert('Success', 'Profile registered successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Navigate to community resident dashboard
            router.replace('/community-dashboard');
          },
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
        {/* Illustration */}
        <View style={styles.illustrationContainer}>
          {/* TODO: REPLACE WITH YOUR ROBOT ILLUSTRATION IMAGE */}
          {/* <Image 
            source={require('../assets/images/community-illustration.png')} 
            style={styles.illustration}
            resizeMode="contain"
          /> */}
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>
              🏘️{'\n\n'}
              Community Illustration{'\n'}
              Placeholder{'\n\n'}
              Replace with your image
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Complete Your Profile</Text>

        {/* Form Container with Background */}
        <View style={styles.formBackground}>
          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar} />
          </View>

          <View style={styles.formContainer}>
            {/* Name Input */}
            <View style={styles.inputWrapper}>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'name' && styles.inputFocused,
                ]}
                placeholder="Enter your name"
                placeholderTextColor="#9CA3AF"
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                editable={!loading}
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'email' && styles.inputFocused,
                ]}
                placeholder="Enter your Email"
                placeholderTextColor="#9CA3AF"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            {/* Community Name Dropdown */}
            <View style={styles.inputWrapper}>
              <View style={[
                styles.pickerContainer,
                focusedField === 'communityName' && styles.inputFocused,
              ]}>
                <Picker
                  selectedValue={formData.communityName}
                  onValueChange={(value) => handleInputChange('communityName', value)}
                  style={styles.picker}
                  enabled={!loading}
                  onFocus={() => setFocusedField('communityName')}
                  onBlur={() => setFocusedField(null)}
                >
                  {communities.map((community, index) => (
                    <Picker.Item
                      key={index}
                      label={community}
                      value={community}
                      enabled={index !== 0}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Block Name Dropdown */}
            <View style={styles.inputWrapper}>
              <View style={[
                styles.pickerContainer,
                focusedField === 'blockName' && styles.inputFocused,
              ]}>
                <Picker
                  selectedValue={formData.blockName}
                  onValueChange={(value) => handleInputChange('blockName', value)}
                  style={styles.picker}
                  enabled={!loading}
                  onFocus={() => setFocusedField('blockName')}
                  onBlur={() => setFocusedField(null)}
                >
                  {blocks.map((block, index) => (
                    <Picker.Item
                      key={index}
                      label={block}
                      value={block}
                      enabled={index !== 0}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Flat Number Input */}
            <View style={styles.inputWrapper}>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'flatNumber' && styles.inputFocused,
                ]}
                placeholder="Flat number"
                placeholderTextColor="#9CA3AF"
                value={formData.flatNumber}
                onChangeText={(value) => handleInputChange('flatNumber', value)}
                onFocus={() => setFocusedField('flatNumber')}
                onBlur={() => setFocusedField(null)}
                editable={!loading}
              />
            </View>
          </View>

          {/* Submit Button */}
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  illustration: {
    width: 200,
    height: 200,
  },
  imagePlaceholder: {
    width: 200,
    height: 200,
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
    marginBottom: 24,
  },
  formBackground: {
    backgroundColor: '#FEF2F2',
    borderRadius: 24,
    padding: 24,
    paddingTop: 16,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  progressBar: {
    width: 60,
    height: 4,
    backgroundColor: '#FB923C',
    borderRadius: 2,
  },
  formContainer: {
    width: '100%',
    marginBottom: 24,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  inputFocused: {
    borderColor: '#FB923C',
    shadowColor: '#FB923C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  picker: {
    width: '100%',
    height: 50,
  },
  submitButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: '#FB923C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#FCA5A5',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});