import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
export default function NotificationsScreen() {
const router = useRouter();
return (
<View style={styles.container}>
<View style={styles.header}>
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Text style={styles.backText}>← Back</Text>
</TouchableOpacity>
<Text style={styles.headerTitle}>Notifications</Text>
<View style={styles.placeholder} />
</View>
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyIcon}>🔔</Text>
    <Text style={styles.emptyTitle}>No Notifications</Text>
    <Text style={styles.emptySubtitle}>
      You don't have any notifications yet
    </Text>
  </View>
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
emptyContainer: {
flex: 1,
justifyContent: 'center',
alignItems: 'center',
padding: 24,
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
});