// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { login } from '../api/auth';
import { useFriendlyError } from '../hooks/useFriendlyError';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation, route }: Props) {
  const prefillEmail = route?.params?.email ?? '';

  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ UNIFIED ERROR HANDLING
  const { error, showError } = useFriendlyError();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    console.log('[DEBUG] Login button pressed:', email); // ← added

    try {
      const res = await login(email.trim().toLowerCase(), password);

      console.log('[DEBUG] Login response:', res); // ← added

      navigation.replace('MainMenu');
    } catch (err: any) {
      console.log('[DEBUG] Login error:', err); // ← added

      // 🔒 SAFE ERROR OBJECT ONLY (from interceptor)
      if (err?.isNetworkError) {
        showError(
          'We couldn’t connect right now. Please check your internet and try again.'
        );
      } else if (err?.status === 401 || err?.status === 403) {
        showError('The email or password you entered is incorrect.');
      } else {
        showError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#003f7f', '#ffffff']}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Etosha Gardens</Text>
          <Text style={styles.subtitle}>Hama Yepedyo</Text>

          <View style={styles.card}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#000000"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />

              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#000000"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {/* 🔴 UNIFIED FRIENDLY ERROR */}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                loading ? styles.buttonDisabled : null,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerText}>
                Not registered yet? Sign up
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footerText}>
            © 2026 Etosha Gardens. All rights reserved.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 18,
    color: '#e6e6e6',
    marginBottom: 30,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  inputContainer: { width: '100%' },
  input: {
    width: '100%',
    backgroundColor: '#f1f1f1',
    paddingVertical: 14,
    paddingHorizontal: 15,
    borderRadius: 12,
    marginBottom: 15,
    fontSize: 16,
    color: '#000',
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '600',
  },

  button: {
    width: '100%',
    backgroundColor: '#0057B7',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  registerText: {
    color: '#0057B7',
    fontSize: 14,
    marginTop: 5,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  footerText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },
});
