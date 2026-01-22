import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import {
  getMyProfile,
  updateMyProfile,
  getMyNextOfKin,
  upsertMyNextOfKin,
} from "../api/api";
import { logout } from "../api/auth";
import { SafeAreaView } from "react-native-safe-area-context";
import IOSBackButton from "../components/IOSBackButton";

type Props = NativeStackScreenProps<RootStackParamList, "Profile">;

export default function ProfileScreen({ navigation }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<any>(null);

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [nextOfKin, setNextOfKin] = useState({
    fullName: "",
    relationship: "",
    phone: "",
    email: "",
    address: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [profileRes, nokRes] = await Promise.all([
        getMyProfile(),
        getMyNextOfKin(),
      ]);

      setProfile(profileRes);
      setPhone(profileRes.phone ?? "");
      setAddress(profileRes.address ?? "");

      if (nokRes) {
        setNextOfKin({
          fullName: nokRes.fullName ?? "",
          relationship: nokRes.relationship ?? "",
          phone: nokRes.phone ?? "",
          email: nokRes.email ?? "",
          address: nokRes.address ?? "",
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function savePersonalDetails() {
    try {
      setSaving(true);
      await updateMyProfile({ phone, address });
    } finally {
      setSaving(false);
    }
  }

  async function saveNextOfKin() {
    try {
      setSaving(true);
      await upsertMyNextOfKin(nextOfKin);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await logout();
            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          },
        },
      ],
      { cancelable: true }
    );
  }

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0b5ed7" />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle="dark-content" />

      {/* iOS-style Back Button */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <IOSBackButton />
      </SafeAreaView>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.name}>
          {profile.firstName} {profile.lastName}
        </Text>
        <Text style={styles.email}>{profile.email}</Text>
      </View>

      {/* PERSONAL DETAILS */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Phone number"
          placeholderTextColor="#000000"
          value={phone}
          onChangeText={setPhone}
        />

        <TextInput
          style={styles.input}
          placeholder="Residential address"
          placeholderTextColor="#000000"
          value={address}
          onChangeText={setAddress}
        />

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={savePersonalDetails}
          disabled={saving}
        >
          <Text style={styles.primaryButtonText}>
            {saving ? "Saving..." : "Save Personal Details"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* NEXT OF KIN */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Next of Kin</Text>

        <TextInput
          style={styles.input}
          placeholder="Full name"
          placeholderTextColor="#000000"
          value={nextOfKin.fullName}
          onChangeText={(v) =>
            setNextOfKin({ ...nextOfKin, fullName: v })
          }
        />

        <TextInput
          style={styles.input}
          placeholder="Relationship"
          placeholderTextColor="#000000"
          value={nextOfKin.relationship}
          onChangeText={(v) =>
            setNextOfKin({ ...nextOfKin, relationship: v })
          }
        />

        <TextInput
          style={styles.input}
          placeholder="Phone number"
          placeholderTextColor="#000000"
          value={nextOfKin.phone}
          onChangeText={(v) =>
            setNextOfKin({ ...nextOfKin, phone: v })
          }
        />

        <TextInput
          style={styles.input}
          placeholder="Address"
          placeholderTextColor="#000000"
          value={nextOfKin.address}
          onChangeText={(v) =>
            setNextOfKin({ ...nextOfKin, address: v })
          }
        />

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={saveNextOfKin}
          disabled={saving}
        >
          <Text style={styles.primaryButtonText}>
            {saving ? "Saving..." : "Save Next of Kin"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* LOGOUT */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5fb",
  },
  headerContainer: {
    paddingHorizontal: 4,
    paddingTop: 8,
    marginBottom: 4,
  },
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  header: {
    padding: 24,
    backgroundColor: "#0b5ed7",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },
  email: {
    marginTop: 4,
    color: "#dbeafe",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#0f172a",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  primaryButton: {
    backgroundColor: "#0b5ed7",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  logoutButton: {
    backgroundColor: "#dc2626",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
