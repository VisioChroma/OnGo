import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image
} from 'react-native';

export default function ModeSelectionScreen() {
  const router = useRouter();

  const handleCommunityResident = () => {
    router.push('/community-resident');
  };

  const handleVillaIndividual = () => {
    Alert.alert(
      'Coming Soon',
      'Villa/Individual mode is currently under development. Please check back soon!',
      [{ text: 'OK' }]
    );
  };

  const handleSecurityStaff = () => {
    router.push('/security-staff');
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>

        {/* Illustration */}
        <View style={styles.illustrationContainer}>
          <Image
            source={require('../assets/images/robo.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>Set Your OnGo Mode</Text>

        {/* Mode Selection Cards */}
        <View style={styles.cardsContainer}>

          {/* Community Resident */}
          <TouchableOpacity
            style={[styles.card, styles.cardActive]}
            onPress={handleCommunityResident}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <View style={styles.iconPlaceholder}>
                <Text style={styles.iconPlaceholderText}>🏢</Text>
              </View>
            </View>
            <Text style={styles.cardText}>Community Resident</Text>
          </TouchableOpacity>

          {/* Villa / Individual */}
          <TouchableOpacity
            style={[styles.card, styles.cardActive]}
            onPress={handleVillaIndividual}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <View style={styles.iconPlaceholder}>
                <Text style={styles.iconPlaceholderText}>🏠</Text>
              </View>
            </View>
            <Text style={styles.cardText}>Villa / Individual</Text>
          </TouchableOpacity>

        </View>

        {/* Security Staff */}
        <TouchableOpacity
          style={[styles.cardWide, styles.cardInactive]}
          onPress={handleSecurityStaff}
          activeOpacity={0.7}
        >
          <View style={styles.iconContainer}>
            <View style={styles.iconPlaceholder}>
              <Text style={styles.iconPlaceholderText}>👮</Text>
            </View>
          </View>
          <Text style={styles.cardText}>Security / Maintenance Staff</Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 40,
  },
  illustrationContainer: {
    marginBottom: 24,
  },
  illustration: {
    width: 250,
    height: 250,
  },
  imagePlaceholder: {
    width: 250,
    height: 250,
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
    marginBottom: 32,
    textAlign: 'center',
  },
  cardsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
    width: '100%',
  },
  card: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardActive: {
    backgroundColor: '#BBF7D0',
  },
  cardWide: {
    width: '100%',
    paddingVertical: 32,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInactive: {
    backgroundColor: '#F0F4F0',
  },
  iconContainer: {
    marginBottom: 12,
  },
  icon: {
    width: 48,
    height: 48,
  },
  iconPlaceholder: {
    width: 64,
    height: 64,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconPlaceholderText: {
    fontSize: 32,
  },
  cardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
});
