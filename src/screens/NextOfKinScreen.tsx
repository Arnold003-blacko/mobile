// src/screens/NextOfKinScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Picker } from "@react-native-picker/picker";
import { RootStackParamList } from "../navigation/RootNavigator";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";
import IOSBackButton from "../components/IOSBackButton";

type Props = NativeStackScreenProps<RootStackParamList, "NextOfKin">;

const RELATIONSHIPS = [
  "Spouse",
  "Child",
  "Sibling",
  "Parent",
  "Relative",
  "Other",
];

export default function NextOfKinScreen({ navigation, route }: Props) {
  const [existingKin, setExistingKin] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { purchaseId, amount } = route.params;

  const [form, setForm] = useState({
    fullName: "",
    relationship: "",
    phone: "",
    email: "",
    address: "",
  });

  const update = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validatePhone = (phone: string) => /^07\d{8}$/.test(phone);

  useEffect(() => {
    const loadExisting = async () => {
      try {
        const res = await api.get("/members/me/next-of-kin");
        if (res.data) setExistingKin(res.data);
      } catch {
        // no NOK yet
      } finally {
        setLoading(false);
      }
    };
    loadExisting();
  }, []);

  const goToCheckout = () => {
    navigation.replace("Checkout", {
      purchaseId,
      paymentContext: "PLAN_PAYMENT",
      ...(typeof amount === "number" ? { amount } : {}),
    });
  };

  const submit = async () => {
    const required: (keyof typeof form)[] = [
      "fullName",
      "relationship",
      "phone",
      "address",
    ];

    for (const field of required) {
      if (!form[field]) {
        Alert.alert(
          "Missing information",
          "Please complete all required fields."
        );
        return;
      }
    }

    if (!validatePhone(form.phone)) {
      Alert.alert(
        "Invalid phone number",
        "Phone number must be in the format 07XXXXXXXX."
      );
      return;
    }

    try {
      setSaving(true);
      await api.patch("/members/me/next-of-kin", {
        fullName: form.fullName,
        relationship: form.relationship,
        phone: form.phone,
        email: form.email || null,
        address: form.address,
      });

      Alert.alert("Saved", "Next of kin saved successfully.", [
        { text: "Continue", onPress: goToCheckout },
      ]);
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message ?? "Failed to save next of kin."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (existingKin) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* iOS-style back arrow */}
          <SafeAreaView edges={["top"]} style={styles.headerContainer}>
            <IOSBackButton />
          </SafeAreaView>

          <Text style={styles.title}>Next of Kin</Text>
          <Text style={styles.subtitle}>
            Your next of kin details are already on record.
          </Text>

          <View style={styles.card}>
            <Row label="Name" value={existingKin.fullName} />
            <Row label="Relationship" value={existingKin.relationship} />
            <Row label="Phone" value={existingKin.phone} />
            {existingKin.email && <Row label="Email" value={existingKin.email} />}
            <Row label="Address" value={existingKin.address} />
          </View>

          <TouchableOpacity style={styles.cta} onPress={goToCheckout}>
            <Text style={styles.ctaText}>Continue to Checkout</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* iOS-style back arrow */}
        <SafeAreaView edges={["top"]} style={styles.headerContainer}>
          <IOSBackButton />
        </SafeAreaView>

        <Text style={styles.title}>Next of Kin</Text>
        <Text style={styles.subtitle}>
          Please provide details for your next of kin.
        </Text>

        <TextInput
          placeholder="Full name"
          placeholderTextColor="#000000"
          returnKeyType="next"
          value={form.fullName}
          onChangeText={(v) => update("fullName", v)}
          style={styles.input}
        />

        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={form.relationship}
            onValueChange={(v) => update("relationship", v)}
            style={{ color: "#000" }} // ensures the selected text is always black
          >
            <Picker.Item label="Select relationship" value="" />
            {RELATIONSHIPS.map((r) => (
              <Picker.Item key={r} label={r} value={r} />
            ))}
          </Picker>
        </View>

        <TextInput
          placeholder="Phone number (07XXXXXXXX)"
          placeholderTextColor="#000000"
          keyboardType={Platform.OS === "ios" ? "number-pad" : "phone-pad"}
          returnKeyType="done"
          blurOnSubmit={true}
          value={form.phone}
          onChangeText={(v) => update("phone", v)}
          onSubmitEditing={Keyboard.dismiss}
          style={styles.input}
        />

        <TextInput
          placeholder="Email (optional)"
          placeholderTextColor="#000000"
          keyboardType="email-address"
          returnKeyType="next"
          autoCapitalize="none"
          value={form.email}
          onChangeText={(v) => update("email", v)}
          style={styles.input}
        />

        <TextInput
          placeholder="Address"
          placeholderTextColor="#000000"
          returnKeyType="done"
          blurOnSubmit={true}
          value={form.address}
          onChangeText={(v) => update("address", v)}
          onSubmitEditing={Keyboard.dismiss}
          style={styles.input}
        />

        <TouchableOpacity
          style={styles.cta}
          onPress={submit}
          disabled={saving}
        >
          <Text style={styles.ctaText}>
            {saving ? "Saving..." : "Save & Continue"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerContainer: {
    paddingHorizontal: 4,
    paddingTop: 8,
    marginBottom: 4,
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  title: { fontSize: 24, fontWeight: "700", marginBottom: 6 },
  subtitle: { color: "#64748B", marginBottom: 20 },

  input: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    color: "#000", // explicitly sets text color
  },

  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 12,
    overflow: "hidden",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 20,
  },

  row: { marginBottom: 10 },
  rowLabel: { color: "#64748B", fontSize: 13 },
  rowValue: { fontWeight: "600", fontSize: 15 },

  cta: {
    marginTop: 10,
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: "center",
  },

  ctaText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
