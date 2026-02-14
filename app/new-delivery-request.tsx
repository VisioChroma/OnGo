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
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../config/supabaseClient';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';

export default function NewDeliveryRequestScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    parcelType: '',
    platformName: '',
    deliveryStatus: 'arrived',
    specialInstructions: '',
  });

  const parcelTypes = [
    'Parcel Type',
    'Food',
    'Electronics',
    'Clothing',
    'Documents',
    'Groceries',
    'Medicine',
    'Other',
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to upload images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.parcelType || formData.parcelType === 'Parcel Type') {
      Alert.alert('Error', 'Please select a parcel type');
      return;
    }
    if (!formData.platformName.trim()) {
      Alert.alert('Error', 'Please enter platform name');
      return;
    }

    setLoading(true);
    try {
      // Get current user and profile
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('No authenticated user found');
      }

      // Get user's community resident profile
      const { data: residentProfile, error: profileError } = await supabase
        .from('community_resident_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      // Upload image to Supabase Storage (if image selected)
      let imageUrl = null;
      if (imageUri) {
        // TODO: Implement image upload to Supabase Storage
        // For now, we'll store the URI (in production, upload to storage)
        imageUrl = imageUri;
      }

      // Create delivery request
      const { data, error } = await supabase
        .from('delivery_requests')
        .insert([
          {
            user_id: user.id,
            resident_name: residentProfile.name,
            resident_email: residentProfile.email,
            community_name: residentProfile.community_name,
            block_name: residentProfile.block_name,
            flat_number: residentProfile.flat_number,
            parcel_type: formData.parcelType,
            platform_name: formData.platformName,
            delivery_status: formData.deliveryStatus,
            special_instructions: formData.specialInstructions,
            order_image_url: imageUrl,
            status: 'pending',
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (error) throw error;

      Alert.alert(
        '✅ Request Placed!',
        'Your delivery request has been sent to security. You will be notified once they accept it.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      console.error('Request Error:', error);
      Alert.alert('Error', error.message || 'Failed to create delivery request');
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.title}>Get My Parcel</Text>

          {/* Parcel Type Dropdown */}
          <View style={styles.inputWrapper}>
            <View style={[
              styles.pickerContainer,
              focusedField === 'parcelType' && styles.inputFocused,
            ]}>
              <Picker
                selectedValue={formData.parcelType}
                onValueChange={(value) => handleInputChange('parcelType', value)}
                style={styles.picker}
                enabled={!loading}
              >
                {parcelTypes.map((type, index) => (
                  <Picker.Item
                    key={index}
                    label={type}
                    value={type}
                    enabled={index !== 0}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Platform Name */}
          <View style={styles.inputWrapper}>
            <TextInput
              style={[
                styles.input,
                focusedField === 'platformName' && styles.inputFocused,
              ]}
              placeholder="Enter Platform name"
              placeholderTextColor="#9CA3AF"
              value={formData.platformName}
              onChangeText={(value) => handleInputChange('platformName', value)}
              onFocus={() => setFocusedField('platformName')}
              onBlur={() => setFocusedField(null)}
              editable={!loading}
            />
          </View>

          {/* Delivery Status */}
          <View style={styles.deliveryStatusContainer}>
            <Text style={styles.sectionTitle}>Delivery Status</Text>
            <View style={styles.radioContainer}>
              <TouchableOpacity
                style={styles.radioOption}
                onPress={() => handleInputChange('deliveryStatus', 'arrived')}
              >
                <View style={styles.radioCircle}>
                  {formData.deliveryStatus === 'arrived' && (
                    <View style={styles.radioSelected} />
                  )}
                </View>
                <Text style={styles.radioLabel}>Arrived</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.radioOption}
                onPress={() => handleInputChange('deliveryStatus', 'on_the_way')}
              >
                <View style={styles.radioCircle}>
                  {formData.deliveryStatus === 'on_the_way' && (
                    <View style={styles.radioSelected} />
                  )}
                </View>
                <Text style={styles.radioLabel}>On the way</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Order Details Upload */}
          <View style={styles.uploadSection}>
            <Text style={styles.sectionTitle}>Order Details</Text>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickImage}
              disabled={loading}
            >
              <Text style={styles.uploadIcon}>☁️</Text>
              <Text style={styles.uploadText}>upload your delivery details</Text>
              <Text style={styles.uploadSubtext}>Screenshot of your order details</Text>
            </TouchableOpacity>
            {imageUri && (
              <Text style={styles.imageSelectedText}>✓ Image selected</Text>
            )}
          </View>

          {/* Special Instructions */}
          <View style={styles.inputWrapper}>
            <Text style={styles.sectionTitle}>
              Special instruction<Text style={styles.optionalText}>(optional)</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                focusedField === 'specialInstructions' && styles.inputFocused,
              ]}
              placeholder="Ex: Fragile, Leave at door step..."
              placeholderTextColor="#9CA3AF"
              value={formData.specialInstructions}
              onChangeText={(value) => handleInputChange('specialInstructions', value)}
              onFocus={() => setFocusedField('specialInstructions')}
              onBlur={() => setFocusedField(null)}
              multiline
              numberOfLines={3}
              editable={!loading}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.confirmButtonText}>Confirm</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE4E1',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    fontSize: 18,
    color: '#000000',
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    minHeight: '80%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 999,
    backgroundColor: '#F9FAFB',
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputFocused: {
    borderColor: '#A78BFA',
    shadowColor: '#A78BFA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  pickerContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  picker: {
    width: '100%',
    height: 50,
  },
  deliveryStatusContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  optionalText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: 'normal',
  },
  radioContainer: {
    flexDirection: 'row',
    gap: 24,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000000',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000000',
  },
  radioLabel: {
    fontSize: 16,
    color: '#000000',
  },
  uploadSection: {
    marginBottom: 20,
  },
  uploadButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    paddingVertical: 32,
    alignItems: 'center',
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 14,
    color: '#6B7280',
  },
  imageSelectedText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  confirmButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 999,
    backgroundColor: '#A78BFA',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  confirmButtonDisabled: {
    backgroundColor: '#C4B5FD',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
