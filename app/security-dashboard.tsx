import { useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Animated,
} from 'react-native';
import { supabase } from '../config/supabaseClient';

export default function SecurityDashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);

  // ⭐ Pulse Animation
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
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

      setProfileData(data);
    } catch (error: any) {
      console.error('Load Profile Error:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleStartDelivery = () => {
    setShowBlockDialog(true);
  };

  const handleBlockSelection = async (block: string) => {
    setSelectedBlock(block);
    setShowBlockDialog(false);

    try {
      Alert.alert(
        'Delivery Started',
        `Robot is now heading to ${block}`,
        [{ text: 'OK' }]
      );

      console.log('Starting delivery to:', block);
    } catch (error) {
      console.error('Delivery Start Error:', error);
      Alert.alert('Error', 'Failed to start delivery');
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace('/auth');
          },
        },
      ]
    );
  };

  const handleNotifications = () => {
    router.push('/notifications');
  };

  const handleViewDeliveries = () => {
    router.push('/view-deliveries');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000000" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <Text style={styles.headerTitle}>Security Dashboard</Text>

      {/* Robot Image */}
      <View style={styles.robotContainer}>
        <Image 
          source={require('../assets/images/ogr.png')} 
          style={styles.robotImage}
          resizeMode="contain"
        />
      </View>

      {/* Battery + Start Delivery */}
      <View style={styles.controlsContainer}>

        {/* Battery */}
        <View style={styles.batteryCard}>
          <View style={styles.batteryPlaceholder}>
            <Text style={styles.batteryLabel}> Battery</Text>
            <Text style={styles.batteryPercentage}>82%</Text>
            <View style={styles.batteryBar}>
              <View style={[styles.batteryFill, { width: '82%' }]} />
            </View>
          </View>
        </View>

        {/* Start Delivery Button */}
        <TouchableOpacity
          style={styles.startDeliveryButton}
          onPress={handleStartDelivery}
          activeOpacity={0.8}
        >
          <Animated.View style={[styles.powerIconWrapper, { transform: [{ scale: pulseAnim }] }]}>
            <Image 
              source={require('../assets/icons/circle.png')} 
              style={styles.powerIcon}
              resizeMode="contain"
            />
          </Animated.View>

          <Text style={styles.startDeliveryText}>Start a delivery</Text>
        </TouchableOpacity>
      </View>

      {/* Profile */}
      <View style={styles.profileCard}>
        <Text style={styles.profileTitle}>Your Profile</Text>

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Phone:</Text>
          <Text style={styles.profileValue}>{profileData?.phone_number || 'N/A'}</Text>
        </View>

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>RERA Number:</Text>
          <Text style={styles.profileValue}>{profileData?.rera_number || 'N/A'}</Text>
        </View>

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Community:</Text>
          <Text style={styles.profileValue}>{profileData?.community_name || 'N/A'}</Text>
        </View>

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Service Number:</Text>
          <Text style={styles.profileValue}>{profileData?.security_service_number || 'N/A'}</Text>
        </View>

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Location:</Text>
          <Text style={styles.profileValue}>{profileData?.location || 'N/A'}</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <TouchableOpacity 
        style={styles.actionButton}
        onPress={handleNotifications}
        activeOpacity={0.7}
      >
        <Text style={styles.actionIcon}>🔔</Text>
        <Text style={styles.actionText}>Notifications</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.actionButton}
        onPress={handleViewDeliveries}
        activeOpacity={0.7}
      >
        <Text style={styles.actionIcon}>📦</Text>
        <Text style={styles.actionText}>View Deliveries</Text>
      </TouchableOpacity>

      {/* ⭐ ADDED EDIT PROFILE BUTTON BELOW VIEW DELIVERIES */}
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => router.push('/edit-profile')}
        activeOpacity={0.7}
      >
        <Text style={styles.actionIcon}>✏️</Text>
        <Text style={styles.actionText}>Edit Profile</Text>
      </TouchableOpacity>

      {/* Sign Out */}
      <View style={{ alignItems: 'center', marginTop: 12 }}>
        <TouchableOpacity 
          style={styles.signOutButton}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Block Dialog */}
      <Modal
        visible={showBlockDialog}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowBlockDialog(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogContainer}>
            <Text style={styles.dialogTitle}>Select Block</Text>
            <Text style={styles.dialogSubtitle}>Choose a building for delivery</Text>

            {['Block A', 'Block B', 'Block C', 'Block D'].map((b) => (
              <TouchableOpacity
                key={b}
                style={styles.blockOption}
                onPress={() => handleBlockSelection(b)}
              >
                <Text style={styles.blockText}>{b}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowBlockDialog(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#6B7280' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#000000', marginBottom: 24 },
  robotContainer: { alignItems: 'center', marginBottom: 24 },
  robotImage: { width: 300, height: 300 },

  controlsContainer: { flexDirection: 'row', gap: 12, marginBottom: 24 },

  batteryCard: {
    flex: 1, backgroundColor: '#1F2937', borderRadius: 16, padding: 16, justifyContent: 'center'
  },

  batteryPlaceholder: { alignItems: 'flex-start' },
  batteryLabel: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  batteryPercentage: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  batteryBar: { width: '100%', height: 8, backgroundColor: '#374151', borderRadius: 4, overflow: 'hidden' },
  batteryFill: { height: '100%', backgroundColor: '#4ADE80', borderRadius: 4 },

  powerIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#00FFFF',
    shadowOpacity: 0.9,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
  },

  powerIcon: {
    width: 40,
    height: 40,
  },

  startDeliveryButton: {
    flex: 1,
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  startDeliveryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', textAlign: 'center' },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  profileTitle: { fontSize: 20, fontWeight: 'bold', color: '#000000', marginBottom: 16 },
  profileRow: { paddingVertical: 8 },
  profileLabel: { fontSize: 14, color: '#6B7280', marginBottom: 4 },
  profileValue: { fontSize: 14, color: '#000000', fontWeight: '500' },

  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#000000', marginBottom: 16 },

  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  actionIcon: { fontSize: 24, marginRight: 16 },
  actionText: { fontSize: 16, color: '#000000', fontWeight: '600' },

  signOutButton: {
    width: 194,
    height: 59,
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signOutText: { color: '#DC2626', fontSize: 16, fontWeight: '600' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  dialogContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },

  dialogTitle: { fontSize: 24, fontWeight: 'bold', color: '#000000', textAlign: 'center', marginBottom: 8 },
  dialogSubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 24 },

  blockOption: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  blockText: { fontSize: 16, fontWeight: '600', color: '#000000', textAlign: 'center' },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginTop: 8,
  },
  cancelText: { fontSize: 16, fontWeight: '600', color: '#6B7280', textAlign: 'center' },
});
