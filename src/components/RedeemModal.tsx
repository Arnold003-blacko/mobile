import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Animated,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import api from "../api/api";
import IOSBackButton from "./IOSBackButton";

type Nav = NativeStackNavigationProp<
  RootStackParamList,
  "DeceasedDetails"
>;

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function RedeemModal({
  visible,
  onClose,
}: Props) {
  const navigation = useNavigation<Nav>();

  const [purchaseId, setPurchaseId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shakeX = useRef(new Animated.Value(0)).current;

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeX, {
        toValue: 8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: -8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: 6,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: -6,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: 0,
        duration: 60,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleVerify = async () => {
    if (!purchaseId.trim()) {
      setError("Purchase ID is required.");
      triggerShake();
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await api.get(
        `/purchases/${purchaseId.trim()}/verify-redeem`
      );

      onClose();

      navigation.navigate("DeceasedDetails", {
        purchaseId: purchaseId.trim(),
        flow: "REDEEM",
        mode: "confirm",
      });
    } catch (err: any) {
      Alert.alert(
        "Redeem failed",
        typeof err?.message === "string"
          ? err.message
          : "This purchase cannot be redeemed."
      );
    } finally {
      setLoading(false);
    }
  };

  const showWhereToFindId = () => {
    Alert.alert(
      "Where to find your Purchase ID",
      "Your Purchase ID appears on every payment receipt.\n\nGo to My Payments, open any receipt, and you will see the Purchase ID clearly displayed on the receipt."
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* iOS-style Back Button */}
          <View style={styles.backButtonContainer}>
            <IOSBackButton onPress={onClose} />
          </View>
          
          <View style={styles.header}>
            <Text style={styles.title}>Redeem Grave</Text>
            <Text style={styles.subtitle}>
              Redeem a grave you have already purchased.
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              • A grave can only be redeemed{" "}
              <Text style={styles.bold}>once</Text>.
            </Text>
            <Text style={styles.infoText}>
              • After verification, you will be asked to enter the
              details of the deceased.
            </Text>
          </View>

          <Animated.View
            style={{ transform: [{ translateX: shakeX }] }}
          >
            <TextInput
              placeholder="Enter Purchase ID"
              value={purchaseId}
              onChangeText={(v) => {
                setPurchaseId(v);
                if (error) setError(null);
              }}
              autoCapitalize="none"
              style={[
                styles.input,
                error && styles.inputError,
              ]}
              placeholderTextColor="#94A3B8"
            />
          </Animated.View>

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <TouchableOpacity
            onPress={showWhereToFindId}
            style={styles.helpLink}
          >
            <Text style={styles.helpText}>
              Where do I find my Purchase ID?
            </Text>
          </TouchableOpacity>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancel}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirm,
                loading && { opacity: 0.6 },
              ]}
              onPress={handleVerify}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmText}>
                  Verify & Continue
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const PRIMARY = "#2563EB";
const ERROR = "#DC2626";

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  backButtonContainer: {
    marginBottom: 8,
    marginTop: -4,
  },
  header: { marginBottom: 14 },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: PRIMARY,
    marginBottom: 4,
  },
  subtitle: { color: "#475569", fontSize: 14 },
  infoBox: {
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
  },
  infoText: { color: "#1E3A8A", fontSize: 13, marginBottom: 4 },
  bold: { fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    color: "#0F172A",
  },
  inputError: { borderColor: ERROR },
  errorText: { color: ERROR, fontSize: 12, marginTop: 6 },
  helpLink: { marginTop: 8, marginBottom: 18 },
  helpText: { color: PRIMARY, fontSize: 13, fontWeight: "600" },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cancel: { paddingVertical: 14, paddingHorizontal: 18 },
  cancelText: {
    color: "#64748B",
    fontWeight: "600",
    fontSize: 15,
  },
  confirm: {
    backgroundColor: PRIMARY,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 18,
    shadowColor: PRIMARY,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  confirmText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
});
