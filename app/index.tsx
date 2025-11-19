import { ResizeMode, Video } from 'expo-av';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { supabase } from '../config/supabaseClient';

export default function SplashScreen() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [targetRoute, setTargetRoute] = useState('/auth');
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    checkAuthAndProfile();
  }, []);

  const checkAuthAndProfile = async () => {
    try {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // No session, go to auth
        setTargetRoute('/auth');
        setIsChecking(false);
        return;
      }

      // User is authenticated, check if they have a profile
      const userId = session.user.id;

      // Check if user is security staff
      const { data: securityData, error: securityError } = await supabase
        .from('security_staff_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (securityData && !securityError) {
        // User is registered as security staff
        setTargetRoute('/security-dashboard');
        setIsChecking(false);
        return;
      }

      // Check if user is community resident (if you have this table)
      const { data: communityData, error: communityError } = await supabase
        .from('community_resident_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (communityData && !communityError) {
        // User is registered as community resident
        setTargetRoute('/community-dashboard');
        setIsChecking(false);
        return;
      }

      // User is authenticated but has no profile, show mode selection
      setTargetRoute('/mode-selection');
      setIsChecking(false);

    } catch (error) {
      console.error('Auth check error:', error);
      setTargetRoute('/auth');
      setIsChecking(false);
    }
  };

  const handleVideoEnd = () => {
    if (!isChecking) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        router.replace(targetRoute as any);
      });
    }
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playAsync();
    }
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Video
        ref={videoRef}
        source={require('../assets/videos/okok.mp4')}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping={false}
        onPlaybackStatusUpdate={(status) => {
          if (status.isLoaded && status.didJustFinish) {
            handleVideoEnd();
          }
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
});
