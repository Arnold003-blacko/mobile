import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Linking } from "react-native";

import { RootStackParamList } from "../navigation/RootNavigator";
import api, { initiatePayNowPayment } from "../api/api";
import IOSBackButton from "../components/IOSBackButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

/* =========================
   PAYMENT OVERLAY
========================= */

function PaymentOverlay({ 
  text, 
  onCancel 
}: { 
  text?: string;
  onCancel?: () => void;
}) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.06,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse]);

  return (
    <View style={styles.overlay}>
      {/* Back button - regular style for processing payments */}
      {onCancel && (
        <SafeAreaView edges={["top"]} style={styles.overlayHeader}>
          <TouchableOpacity
            onPress={onCancel}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color="#0F172A" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}

      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <LinearGradient colors={["#2563EB", "#60A5FA"]} style={styles.orb} />
      </Animated.View>

      <Text style={styles.overlayTitle}>
        {text ?? "Waiting for payment"}
      </Text>
      <Text style={styles.overlaySubtitle}>
        Please complete the payment.
      </Text>
    </View>
  );
}

/* =========================
   CHECKOUT SCREEN
========================= */

export default function CheckoutScreen({ route, navigation }: Props) {
  const { purchaseId, paymentContext, amount } = route.params;

  const [data, setData] = useState<any>(null);
  const [method, setMethod] = useState<"PAYNOW" | "ECOCASH" | null>(null);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [currentPaymentId, setCurrentPaymentId] = useState<string | null>(null);
  const [lastKnownStatus, setLastKnownStatus] = useState<string | null>(null);

  const [inlineError, setInlineError] = useState<string | null>(null);

  const showInlineError = (message: string) => {
    setInlineError(message);
    setTimeout(() => setInlineError(null), 5000);
  };

  /* =========================
     FETCH CHECKOUT
  ========================= */

  const fetchCheckout = async () => {
    const res = await api.get(`/checkout/${purchaseId}`);
    setData(res.data);
  };

  useEffect(() => {
    fetchCheckout()
      .catch(() =>
        showInlineError("Unable to load payment details. Please try again.")
      )
      .finally(() => setLoading(false));
  }, [purchaseId]);

  /* =========================
     POLLING
  ========================= */

  useEffect(() => {
    if (!processing) return;

    const interval = setInterval(async () => {
      try {
        await fetchCheckout();
      } catch {
        // silent retry
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [processing, purchaseId]);

  /* =========================
     BACKEND COMPLETION
  ========================= */

  useEffect(() => {
    if (!data) return;

    if (data.isPaymentComplete === true) {
      setProcessing(false);
      setCurrentPaymentId(null);
      setLastKnownStatus(null);
      navigation.replace("PaymentSuccess", {
        purchaseId,
        paymentContext,
      });
      return;
    }

    // 🔒 Track payment ID when we start processing
    if (processing && data.lastPaymentId && !currentPaymentId) {
      setCurrentPaymentId(data.lastPaymentId);
      setLastKnownStatus(data.lastPaymentStatus || "INITIATED");
      return;
    }

    // ✅ ONLY show error if:
    // 1. We're processing a payment
    // 2. We have a tracked payment ID (current attempt)
    // 3. Payment status changed FROM INITIATED TO FAILED/EXPIRED (actual failure)
    if (
      processing &&
      currentPaymentId &&
      data.lastPaymentId === currentPaymentId &&
      lastKnownStatus === "INITIATED" &&
      ["FAILED", "EXPIRED"].includes(data.lastPaymentStatus || "")
    ) {
      setProcessing(false);
      setCurrentPaymentId(null);
      setLastKnownStatus(null);
      showInlineError("Payment was not successful. No money was deducted.");
      return;
    }

    // Update last known status while processing
    if (processing && data.lastPaymentStatus) {
      setLastKnownStatus(data.lastPaymentStatus);
    }
  }, [
    data?.isPaymentComplete,
    data?.lastPaymentStatus,
    data?.lastPaymentId,
    processing,
    currentPaymentId,
    lastKnownStatus,
    navigation,
    purchaseId,
    paymentContext,
  ]);

  /* =========================
     AMOUNT
  ========================= */

  const amountToPay = useMemo(() => {
    if (typeof amount === "number" && amount > 0) return amount;
    return Number(data?.amountToPay ?? 0);
  }, [amount, data]);

  if (loading || !data) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color="#2563EB" />
      </View>
    );
  }

  const isInstallment = !!data.planMonths;

  /* =========================
     PROCEED
  ========================= */

  const handleProceed = () => {
    if (!method) return;

    if (!amountToPay || amountToPay <= 0) {
      showInlineError("Invalid payment amount.");
      return;
    }

    // Reset tracking for new payment attempt
    setCurrentPaymentId(null);
    setLastKnownStatus(null);
    setProcessing(true);

    setTimeout(async () => {
      try {
        if (method === "PAYNOW") {
          const res = await initiatePayNowPayment({
            purchaseId,
            amount: amountToPay,
          });

          await fetchCheckout();
          await Linking.openURL(res.redirectUrl);
          return;
        }

        if (method === "ECOCASH") {
          if (!phone) {
            setProcessing(false);
            showInlineError("Please enter your EcoCash number.");
            return;
          }

          await api.post("/payments/paynow/ecocash", {
            purchaseId,
            phone,
            amount: amountToPay,
          });
        }
      } catch {
        setProcessing(false);
        showInlineError(
          "Unable to start payment. Please check your connection and try again."
        );
      }
    }, 300);
  };

  return (
    <LinearGradient colors={["#F8FAFF", "#EEF2FF"]} style={styles.container}>
      {processing && (
        <PaymentOverlay
          text={
            method === "ECOCASH"
              ? "Confirm on your phone"
              : "Redirecting to payment"
          }
          onCancel={() => {
            setProcessing(false);
            setCurrentPaymentId(null);
            setLastKnownStatus(null);
          }}
        />
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* iOS-style back arrow - only shown when not processing */}
          {!processing && (
            <SafeAreaView edges={["top"]} style={styles.headerContainer}>
              <IOSBackButton />
            </SafeAreaView>
          )}

          <Text style={styles.title}>Almost there</Text>
          <Text style={styles.subtitle}>
            Review your details before continuing.
          </Text>

          {inlineError && (
            <Text style={styles.inlineError}>{inlineError}</Text>
          )}

          <BlurView intensity={50} style={styles.card}>
            <Row label="Section" value={data.section} />
            <Row
              label="Plan"
              value={isInstallment ? `${data.planMonths} months` : "Full payment"}
            />
            <Row
              label="Amount"
              value={`${data.currency} ${amountToPay}`}
              strong
            />
          </BlurView>

          <Text style={styles.section}>Payment method</Text>

          {["PAYNOW", "ECOCASH"].map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setMethod(m as any)}
              style={[
                styles.method,
                method === m && styles.methodActive,
              ]}
            >
              <Text
                style={[
                  styles.methodText,
                  method === m && styles.methodTextActive,
                ]}
              >
                {m}
              </Text>
            </TouchableOpacity>
          ))}

          {method === "ECOCASH" && (
            <TextInput
              placeholder="EcoCash phone number"
              placeholderTextColor="#000000"
              keyboardType={Platform.OS === "ios" ? "number-pad" : "phone-pad"}
              returnKeyType="done"
              blurOnSubmit={true}
              value={phone}
              onChangeText={setPhone}
              onSubmitEditing={Keyboard.dismiss}
              style={styles.input}
            />
          )}

          <TouchableOpacity
            disabled={!method || processing}
            onPress={handleProceed}
            style={[
              styles.cta,
              (!method || processing) && { opacity: 0.4 },
            ]}
          >
            <Text style={styles.ctaText}>
              {processing ? "Processing…" : "Proceed to payment"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

/* =========================
   ROW
========================= */

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, strong && styles.valueStrong]}>
        {value}
      </Text>
    </View>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  title: { fontSize: 30, fontWeight: "700", color: "#0F172A", marginTop: 8 },
  subtitle: { marginBottom: 24, color: "#64748B", fontSize: 15 },
  inlineError: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    fontWeight: "600",
  },
  card: {
    borderRadius: 28,
    padding: 22,
    backgroundColor: "rgba(255,255,255,0.65)",
    marginBottom: 28,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  label: { color: "#64748B", fontSize: 14 },
  value: { fontWeight: "600", color: "#0F172A" },
  valueStrong: { fontSize: 18, color: "#2563EB" },
  section: { fontWeight: "600", marginBottom: 10, color: "#1E293B" },
  method: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
  },
  methodActive: { borderColor: "#2563EB", borderWidth: 1 },
  methodText: { fontWeight: "600", color: "#334155" },
  methodTextActive: { color: "#2563EB" },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cta: {
    marginTop: "auto",
    backgroundColor: "#2563EB",
    borderRadius: 28,
    paddingVertical: 20,
    alignItems: "center",
  },
  ctaText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(248,250,255,0.96)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  overlayHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  backButtonText: {
    marginLeft: 4,
    fontSize: 17,
    fontWeight: "600",
    color: "#0F172A",
  },
  orb: { width: 96, height: 96, borderRadius: 48, marginBottom: 28 },
  overlayTitle: { fontSize: 18, fontWeight: "600", color: "#0F172A" },
  overlaySubtitle: { marginTop: 6, fontSize: 14, color: "#64748B" },
});
