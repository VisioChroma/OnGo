import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../config/supabaseClient';

export default function CommunityDashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    loadProfile();
    
    // Subscribe to delivery request status changes
    const subscription = supabase
      .channel('delivery_updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'delivery_requests',
          filter: `user_id=eq.${profileData?.user_id}`,
        },
        (payload) => {
          if (payload.new.status === 'accepted') {
            Alert.alert(
              '✅ Request Accepted!',
              'Security staff has accepted your delivery request. Your parcel will be delivered soon!',
              [{ text: 'OK' }]
            );
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [profileData?.user_id]);

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.replace('/auth');
        return;
      }

      const { data, error } = await supabase
        .from('community_resident_profiles')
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

  const handleNewRequest = () => {
    router.push('/new-delivery-request');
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FB923C" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.welcomeText}>Welcome, User!</Text>

        {/* Robot Image */}
        <View style={styles.robotContainer}>
          {/* TODO: REPLACE WITH YOUR ROBOT IMAGE */}
          {/* <Image 
            source={require('../assets/images/delivery-robot-main.png')} 
            style={styles.robotImage}
            resizeMode="contain"
          /> */}
          <View style={styles.robotPlaceholder}>
            <Text style={styles.robotPlaceholderText}>
              🤖{'\n\n'}Robot Image{'\n'}Placeholder
            </Text>
          </View>
        </View>

        {/* Action Cards */}
        <View style={styles.cardsContainer}>
          {/* New Request Card - ACTIVE */}
          <TouchableOpacity
            style={[styles.card, styles.cardActive]}
            onPress={handleNewRequest}
            activeOpacity={0.7}
          >
            <View style={styles.cardIconContainer}>
              <Text style={styles.cardIcon}>🍽️</Text>
            </View>
            <Text style={styles.cardText}>New Request</Text>
          </TouchableOpacity>

          {/* Ready To Go Card - STATIC */}
          <View style={[styles.card, styles.cardStatic]}>
            <View style={styles.cardIconContainer}>
              <Text style={styles.cardIcon}>🔗</Text>
            </View>
            <Text style={styles.cardText}>Ready To Go</Text>
            <Text style={styles.cardSubtext}>(no happening process)</Text>
          </View>
        </View>

        <View style={styles.cardsContainer}>
          {/* Battery Card - STATIC */}
          <View style={[styles.card, styles.cardStatic]}>
            <View style={styles.batteryHeader}>
              <Text style={styles.batteryIcon}>⚡</Text>
              <Text style={styles.batteryLabel}>Battery</Text>
              <Text style={styles.batteryPercentage}>82%</Text>
            </View>
            <View style={styles.batteryBarContainer}>
              <View style={styles.batteryBar}>
                <View style={[styles.batteryFill, { width: '82%' }]} />
              </View>
            </View>
          </View>

          {/* Home Location Card - STATIC */}
          <View style={[styles.card, styles.cardStatic]}>
            <View style={styles.homeHeader}>
              <Text style={styles.homeIcon}>📍</Text>
              <Text style={styles.homeLabel}>Home</Text>
            </View>
            <Text style={styles.homeAddress}>
              {profileData?.community_name || 'Green Valley Apartments'}
            </Text>
            <Text style={styles.homeDetails}>
              {profileData?.block_name}, flat {profileData?.flat_number}
            </Text>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity 
          style={styles.signOutButton}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Navigation - STATIC */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navButton}>
          <Text style={styles.navIcon}>🏠</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navButton, styles.navButtonActive]}>
          <Text style={styles.navIcon}>🚚</Text>
          <Text style={styles.navLabel}>On Go</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton}>
          <Text style={styles.navIcon}>📋</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 24,
  },
  robotContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  robotImage: {
    width: 320,
    height: 320,
  },
  robotPlaceholder: {
    width: 320,
    height: 320,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  robotPlaceholderText: {
    color: '#9CA3AF',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  cardsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  card: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    minHeight: 120,
  },
  cardActive: {
    backgroundColor: '#2D3748',
  },
  cardStatic: {
    backgroundColor: '#2D3748',
    opacity: 0.9,
  },
  cardIconContainer: {
    marginBottom: 12,
  },
  cardIcon: {
    fontSize: 32,
  },
  cardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardSubtext: {
    fontSize: 12,
    color: '#A0AEC0',
  },
  batteryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  batteryIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  batteryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  batteryPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  batteryBarContainer: {
    width: '100%',
  },
  batteryBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#4A5568',
    borderRadius: 4,
    overflow: 'hidden',
  },
  batteryFill: {
    height: '100%',
    backgroundColor: '#48BB78',
    borderRadius: 4,
  },
  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  homeIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  homeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  homeAddress: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  homeDetails: {
    fontSize: 12,
    color: '#A0AEC0',
  },
  signOutButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  signOutText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 40,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  navButton: {
    alignItems: 'center',
    padding: 8,
  },
  navButtonActive: {
    backgroundColor: '#2D3748',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    flexDirection: 'row',
    gap: 8,
  },
  navIcon: {
    fontSize: 24,
  },
  navLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});