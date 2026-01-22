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
  Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { signup, saveToken, login } from '../api/auth';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFriendlyError } from '../hooks/useFriendlyError';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import IOSBackButton from '../components/IOSBackButton';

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

  const { error, showError } = useFriendlyError();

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

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const validate = () => {
    if (!firstName.trim()) {
      showError('First name is required.');
      return false;
    }
    if (!lastName.trim()) {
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
    if (!nationalId.trim()) {
      showError('National ID is required.');
      return false;
    }
    if (!phone.trim()) {
      showError('Phone is required.');
      return false;
    }
    if (!address || !city) {
      showError('Address and city are required.');
      return false;
    }
    if (!email.trim()) {
      showError('Email is required.');
      return false;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters.');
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
      {/* iOS-style Back Button */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <IOSBackButton />
      </SafeAreaView>
      
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid={true}
        extraScrollHeight={100}
        keyboardShouldPersistTaps="handled"
        enableResetScrollToCoords={false}
        showsVerticalScrollIndicator={true}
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
            placeholderTextColor="#000000"
            value={firstName}
            onChangeText={setFirstName}
          />
          <TextInput
            style={styles.input}
            placeholder="Surname"
            placeholderTextColor="#000000"
            value={lastName}
            onChangeText={setLastName}
          />

          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDobPicker(true)}
          >
            <Text style={{ color: dateOfBirth ? '#000' : '#000000' }}>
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
            <Picker
              selectedValue={gender}
              onValueChange={setGender}
              style={{ color: '#000' }}
            >
              <Picker.Item label="Select Gender" value="" />
              <Picker.Item label="Male" value="MALE" />
              <Picker.Item label="Female" value="FEMALE" />
            </Picker>
          </View>

          <TextInput
            style={styles.input}
            placeholder="ID Example: XX-XXXXXXLXX"
            placeholderTextColor="#000000"
            value={nationalId}
            onChangeText={setNationalId}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone"
            placeholderTextColor="#000000"
            keyboardType={Platform.OS === "ios" ? "number-pad" : "phone-pad"}
            returnKeyType="done"
            blurOnSubmit={true}
            value={phone}
            onChangeText={setPhone}
            onSubmitEditing={Keyboard.dismiss}
          />
          <TextInput
            style={styles.input}
            placeholder="Address"
            placeholderTextColor="#000000"
            value={address}
            onChangeText={setAddress}
          />
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor="#000000"
            value={city}
            onChangeText={setCity}
          />

          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={country}
              onValueChange={setCountry}
              style={{ color: '#000' }}
            >
              {COUNTRIES.map((c) => (
                <Picker.Item key={c} label={c} value={c} />
              ))}
            </Picker>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#000000"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="Password (6+ characters)"
            placeholderTextColor="#000000"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor="#000000"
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

          <Text style={styles.infoText}>
            Password must be at least 6 characters. Any combination of letters, numbers, or symbols is allowed.
          </Text>
        </View>
      </KeyboardAwareScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scrollContainer: { flexGrow: 1, padding: 20, paddingBottom: 100 },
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
    color: '#000', // ensures typed text is black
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
  infoText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },
});
