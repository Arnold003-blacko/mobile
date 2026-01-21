import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { usePurchaseFlow } from "../components/PurchaseFlowContext";
import IOSBackButton from "../components/IOSBackButton";

/* =========================
   NAV TYPES
========================= */

type Props = NativeStackScreenProps<
  RootStackParamList,
  "PaymentSuccess"
>;

/* ───────────────────────────────────────────── */
/* PAYMENT SUCCESS SCREEN */
/* ───────────────────────────────────────────── */

export default function PaymentSuccessScreen({
  navigation,
  route,
}: Props) {
  const { purchaseId } = route.params;

  const { state, clearFlow } = usePurchaseFlow();
  const { paymentContext, deceasedDetails } = state;

  const hasNavigatedRef = useRef(false);

  /* =====================================================
     ✅ NAVIGATION ONLY (NO SAVING HERE)
  ===================================================== */
  const proceed = () => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;

    // ✅ ONLY immediate burial requires deceased confirmation
    if (
      paymentContext === "IMMEDIATE_GRAVE" &&
      purchaseId
    ) {
      navigation.replace("DeceasedDetails", {
        purchaseId,
        paymentContext,
        mode: "confirm",
        deceasedDetails,
      });
      return;
    }

    // ✅ ALL OTHER PAYMENTS END HERE
    clearFlow();
    navigation.reset({
      index: 0,
      routes: [{ name: "MainMenu" }],
    });
  };

  useEffect(() => {
    const timer = setTimeout(proceed, 1800);
    return () => clearTimeout(timer);
  }, []);

  const handleBack = () => {
    clearFlow();
    navigation.reset({
      index: 0,
      routes: [{ name: "MainMenu" }],
    });
  };

  return (
    <LinearGradient
      colors={["#F8FAFF", "#EEF2FF"]}
      style={styles.container}
    >
      {/* iOS-style Back Button */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <IOSBackButton onPress={handleBack} />
      </SafeAreaView>
      
      <View style={styles.iconWrapper}>
        <Text style={styles.check}>✓</Text>
      </View>

      <Text style={styles.title}>Payment successful</Text>

      <Text style={styles.message}>
        Your payment has been received successfully.
      </Text>

      {paymentContext === "IMMEDIATE_GRAVE" && (
        <Text style={styles.subMessage}>
          Please confirm the deceased details to complete
          this process.
        </Text>
      )}

      <TouchableOpacity onPress={proceed} style={styles.cta}>
        <Text style={styles.ctaText}>
          {paymentContext === "IMMEDIATE_GRAVE"
            ? "Confirm Deceased Details"
            : "Go to Home"}
        </Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

/* ───────────────────────────────────────────── */
/* STYLES */
/* ───────────────────────────────────────────── */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  iconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },
  check: {
    color: "#FFFFFF",
    fontSize: 48,
    fontWeight: "700",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    color: "#334155",
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 22,
  },
  subMessage: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 36,
    lineHeight: 20,
  },
  cta: {
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    paddingHorizontal: 42,
    borderRadius: 28,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
