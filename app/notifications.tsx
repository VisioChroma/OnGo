import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../config/supabaseClient';

interface DeliveryRequest {
  id: string;
  resident_name: string;
  resident_email: string;
  block_name: string;
  flat_number: string;
  parcel_type: string;
  platform_name: string;
  delivery_status: string;
  special_instructions: string;
  status: string;
  created_at: string;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requests, setRequests] = useState<DeliveryRequest[]>([]);
  const [securityProfile, setSecurityProfile] = useState<any>(null);

  useEffect(() => {
    loadSecurityProfile();
    loadRequests();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('delivery_requests_channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'delivery_requests',
        },
        (payload) => {
          console.log('New request received:', payload);
          loadRequests();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadSecurityProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { data, error } = await supabase
        .from('security_staff_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      setSecurityProfile(data);
    } catch (error: any) {
      console.error('Load Security Profile Error:', error);
    }
  };

  const loadRequests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.replace('/auth');
        return;
      }

      // Get security staff profile first
      const { data: securityData, error: securityError } = await supabase
        .from('security_staff_profiles')
        .select('community_name')
        .eq('user_id', user.id)
        .single();

      if (securityError) throw securityError;

      // Fetch delivery requests for the same community
      const { data, error } = await supabase
        .from('delivery_requests')
        .select('*')
        .eq('community_name', securityData.community_name)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setRequests(data || []);
    } catch (error: any) {
      console.error('Load Requests Error:', error);
      Alert.alert('Error', 'Failed to load delivery requests');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const handleAcceptRequest = (request: DeliveryRequest) => {
    Alert.alert(
      'Accept Delivery Request?',
      `Accept delivery request from ${request.resident_name} (${request.block_name}, Flat ${request.flat_number})?\n\nParcel: ${request.parcel_type} from ${request.platform_name}`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Accept',
          onPress: () => acceptRequest(request.id, request.user_id),
        },
      ]
    );
  };

  const acceptRequest = async (requestId: string, userId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Update request status to accepted
      const { error } = await supabase
        .from('delivery_requests')
        .update({
          status: 'accepted',
          accepted_by: user.id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      if (error) throw error;

      Alert.alert('✅ Request Accepted', 'The resident has been notified!');
      loadRequests(); // Reload to update the list
    } catch (error: any) {
      console.error('Accept Request Error:', error);
      Alert.alert('Error', 'Failed to accept request');
    }
  };

  const handleRejectRequest = (requestId: string) => {
    Alert.alert(
      'Reject Request?',
      'Are you sure you want to reject this delivery request?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => rejectRequest(requestId),
        },
      ]
    );
  };

  const rejectRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('delivery_requests')
        .update({
          status: 'rejected',
          updated_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      if (error) throw error;

      Alert.alert('Request Rejected', 'The delivery request has been rejected.');
      loadRequests();
    } catch (error: any) {
      console.error('Reject Request Error:', error);
      Alert.alert('Error', 'Failed to reject request');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#F59E0B';
      case 'accepted':
        return '#10B981';
      case 'rejected':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'accepted':
        return 'Accepted';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ADE80" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Requests</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Requests List */}
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {requests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>No Delivery Requests</Text>
            <Text style={styles.emptySubtitle}>
              There are no delivery requests at the moment
            </Text>
          </View>
        ) : (
          requests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              {/* Status Badge */}
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(request.status) },
                ]}
              >
                <Text style={styles.statusText}>
                  {getStatusText(request.status)}
                </Text>
              </View>

              {/* Resident Info */}
              <View style={styles.requestHeader}>
                <Text style={styles.residentName}>{request.resident_name}</Text>
                <Text style={styles.residentLocation}>
                  {request.block_name}, Flat {request.flat_number}
                </Text>
              </View>

              {/* Parcel Details */}
              <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Parcel Type:</Text>
                  <Text style={styles.detailValue}>{request.parcel_type}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Platform:</Text>
                  <Text style={styles.detailValue}>{request.platform_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Delivery Status:</Text>
                  <Text style={styles.detailValue}>
                    {request.delivery_status === 'arrived' ? 'Arrived' : 'On the way'}
                  </Text>
                </View>
                {request.special_instructions && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Instructions:</Text>
                    <Text style={styles.detailValue}>
                      {request.special_instructions}
                    </Text>
                  </View>
                )}
              </View>

              {/* Action Buttons (only for pending requests) */}
              {request.status === 'pending' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => handleRejectRequest(request.id)}
                  >
                    <Text style={styles.rejectButtonText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.acceptButton]}
                    onPress={() => handleAcceptRequest(request)}
                  >
                    <Text style={styles.acceptButtonText}>Accept</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Timestamp */}
              <Text style={styles.timestamp}>
                {new Date(request.created_at).toLocaleString()}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  placeholder: {
    width: 60,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  requestHeader: {
    marginBottom: 16,
  },
  residentName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  residentLocation: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  rejectButton: {
    backgroundColor: '#FEE2E2',
  },
  rejectButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
  },
});
