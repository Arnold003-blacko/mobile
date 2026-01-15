// src/screens/RegistrationScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { signup, saveToken, login } from '../api/auth';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFriendlyError } from '../hooks/useFriendlyError';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegistrationScreen({ navigation }: Props) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [gender, setGender] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Zimbabwe');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] =
    useState<'Weak' | 'Medium' | 'Strong' | ''>('');

  const { error, showError } = useFriendlyError();

  const nameRegex = /^[A-Za-z\s'-]+$/;
  const phoneRegex = /^\d{10}$/;
  const emailRegex = /^\S+@\S+\.\S+$/;
  const nationalIdRegex = /^[0-9A-Za-z-]{5,20}$/;
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

  const COUNTRIES: string[] = [
    'Zimbabwe',
    'South Africa',
    'Zambia',
    'Botswana',
    'Namibia',
    'Mozambique',
    'Eswatini',
    'Lesotho',
    'Malawi',
    'United Kingdom',
    'Ireland',
    'United States',
    'Canada',
    'Australia',
    'New Zealand',
    'United Arab Emirates',
  ];

  const calculatePasswordStrength = (value: string) => {
    if (!value) return '';
    if (value.length >= 8) return 'Strong';
    if (value.length >= 6) return 'Medium';
    return 'Weak';
  };

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const validate = () => {
    if (!firstName.trim() || !nameRegex.test(firstName)) {
      showError('First name is required.');
      return false;
    }
    if (!lastName.trim() || !nameRegex.test(lastName)) {
      showError('Surname is required.');
      return false;
    }
    if (!dateOfBirth) {
      showError('Please select your date of birth.');
      return false;
    }
    if (!gender) {
      showError('Please select your gender.');
      return false;
    }
    if (!nationalIdRegex.test(nationalId)) {
      showError('Invalid National ID.');
      return false;
    }
    if (!phoneRegex.test(phone)) {
      showError('Phone number must be exactly 10 digits.');
      return false;
    }
    if (!address || !city) {
      showError('Address and city are required.');
      return false;
    }
    if (!emailRegex.test(email)) {
      showError('Invalid email address.');
      return false;
    }
    if (!passwordRegex.test(password)) {
      showError(
        'Password must be at least 6 characters and contain letters and numbers.'
      );
      return false;
    }
    if (password !== confirmPassword) {
      showError('Passwords do not match.');
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      const payload = {
        firstName,
        lastName,
        dateOfBirth: formatDate(dateOfBirth!),
        gender,
        nationalId,
        phone,
        address,
        city,
        country,
        email: email.toLowerCase(),
        password,
      };

      const res = await signup(payload);
      const token = res?.token ?? res?.accessToken;

      if (token) {
        await saveToken(token);
        navigation.replace('MainMenu');
        return;
      }

      const loginRes = await login(payload.email, payload.password);
      if (loginRes?.token) {
        await saveToken(loginRes.token);
        navigation.replace('MainMenu');
      }
    } catch {
      showError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#003f7f', '#ffffff']} style={styles.gradient}>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Etosha Gardens</Text>
        <Text style={styles.subtitle}>Create Your Account</Text>

        <View style={styles.card}>
          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TextInput
            style={styles.input}
            placeholder="First name"
            value={firstName}
            onChangeText={setFirstName}
          />
          <TextInput
            style={styles.input}
            placeholder="Surname"
            value={lastName}
            onChangeText={setLastName}
          />

          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDobPicker(true)}
          >
            <Text>
              {dateOfBirth ? formatDate(dateOfBirth) : 'Date of Birth'}
            </Text>
          </TouchableOpacity>

          {showDobPicker && (
            <DateTimePicker
              value={dateOfBirth ?? new Date()}
              mode="date"
              onChange={(_, d) => {
                setShowDobPicker(false);
                if (d) setDateOfBirth(d);
              }}
            />
          )}

          <View style={styles.pickerWrap}>
            <Picker selectedValue={gender} onValueChange={setGender}>
              <Picker.Item label="Select Gender" value="" />
              <Picker.Item label="Male" value="MALE" />
              <Picker.Item label="Female" value="FEMALE" />
            </Picker>
          </View>

          <TextInput
            style={styles.input}
            placeholder="National ID"
            value={nationalId}
            onChangeText={setNationalId}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <TextInput
            style={styles.input}
            placeholder="Address"
            value={address}
            onChangeText={setAddress}
          />
          <TextInput
            style={styles.input}
            placeholder="City"
            value={city}
            onChangeText={setCity}
          />

          <View style={styles.pickerWrap}>
            <Picker selectedValue={country} onValueChange={setCountry}>
              {COUNTRIES.map((c) => (
                <Picker.Item key={c} label={c} value={c} />
              ))}
            </Picker>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setPasswordStrength(calculatePasswordStrength(t));
            }}
          />
          {passwordStrength ? (
            <Text>Password strength: {passwordStrength}</Text>
          ) : null}
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Register</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scrollContainer: { flexGrow: 1, padding: 20 },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#e6e6e6',
    textAlign: 'center',
    marginBottom: 25,
  },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 25 },
  input: {
    backgroundColor: '#f1f1f1',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
  },
  pickerWrap: {
    backgroundColor: '#f1f1f1',
    borderRadius: 12,
    marginBottom: 14,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  errorText: { color: '#B91C1C', fontWeight: '600' },
  button: {
    backgroundColor: '#0057B7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
