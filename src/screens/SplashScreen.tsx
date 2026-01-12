import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }: Props) {
  const scaleAnim = useRef(new Animated.Value(0)).current; // Gradient scale
  const textOpacity = useRef(new Animated.Value(0)).current; // Text fade in
  const fadeOutAnim = useRef(new Animated.Value(1)).current; // Splash fade out

  useEffect(() => {
    // Sequence of animations
    Animated.sequence([
      // Gradient scales up
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: true,
      }),
      // Fade in text
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
      // Fade out entire splash
      Animated.timing(fadeOutAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.replace('Login');
    });
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeOutAnim }]}>
      <Animated.View
        style={[styles.gradientWrapper, { transform: [{ scale: scaleAnim }] }]}
      >
        <LinearGradient
          colors={['#003f7f', '#ffffff']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        />
      </Animated.View>

      <Animated.View style={[styles.textWrapper, { opacity: textOpacity }]}>
        <Text style={styles.title}>Etosha Gardens</Text>
        <Text style={styles.subtitle}>Hama Yepedyo</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#003f7f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height,
  },
  gradient: {
    width: '100%',
    height: '100%',
  },
  textWrapper: {
    position: 'absolute',
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  subtitle: {
    fontSize: 18,
    color: '#e6e6e6',
    marginTop: 5,
  },
});
