import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import api from "../api/api";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import IOSBackButton from "../components/IOSBackButton";

/* =========================
   TYPES
========================= */

type Props = NativeStackScreenProps<
  RootStackParamList,
  "PaymentReceipt"
>;

type Payment = {
  id: string;
  amount: string;
  currency: string;
  status: string;
  reference: string;
  createdAt: string;
  purchaseId: string;
  section?: string;
};

/* =========================
   HELPERS
========================= */

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const getStatusMeta = (status: string) => {
  switch (status) {
    case "SUCCESS":
    case "PAID":
      return { text: "Payment Successful", color: "#16A34A" };

    case "FAILED":
    case "CANCELLED":
      return { text: "Payment Failed", color: "#DC2626" };

    case "EXPIRED":
      return { text: "Payment Expired", color: "#EA580C" };

    default:
      return { text: "Payment Pending", color: "#D97706" };
  }
};

/* =========================
   SCREEN
========================= */

export default function PaymentReceiptScreen({ route }: Props) {
  const { paymentId } = route.params;

  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await api.get("/payments/my");
      const found = res.data.find(
        (p: Payment) => p.id === paymentId
      );
      setPayment(found ?? null);
      setLoading(false);
    };
    load();
  }, [paymentId]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!payment) {
    return (
      <View style={styles.loader}>
        <Text>Receipt not found</Text>
      </View>
    );
  }

  const statusMeta = getStatusMeta(payment.status);
  const qrValue = `${api.defaults.baseURL}/verify/receipt/${payment.reference}`;

  return (
    <View style={styles.root}>
      {/* iOS-style Back Button */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <IOSBackButton />
      </SafeAreaView>
      
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* LOGO */}
        <Image
          source={require("../../assets/etosha_logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>Payment Receipt</Text>
        <Text style={styles.subtitle}>
          Official confirmation of payment
        </Text>

        {/* RECEIPT CARD */}
        <View style={styles.card}>
          <Text style={styles.amount}>
            {payment.currency} {payment.amount}
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <Text
              style={[
                styles.value,
                { color: statusMeta.color, fontWeight: "700" },
              ]}
            >
              {statusMeta.text}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>
              {formatDate(payment.createdAt)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Receipt ID</Text>
            <Text style={styles.value} numberOfLines={0}>
              {payment.reference}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Purchase ID</Text>
            <Text style={styles.value} numberOfLines={0}>
              {payment.purchaseId}
            </Text>
          </View>

          {payment.section && (
            <View style={styles.row}>
              <Text style={styles.label}>Section</Text>
              <Text style={styles.value}>{payment.section}</Text>
            </View>
          )}

          {/* QR CODE */}
          <View style={styles.qrContainer}>
            <QRCode value={qrValue} size={160} />
            <Text style={styles.qrHint}>
              Scan to verify receipt
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Etosha Gardens • Official Receipt
        </Text>
      </ScrollView>
    </View>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  headerContainer: {
    paddingHorizontal: 4,
    paddingTop: 8,
    marginBottom: 4,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scroll: {
    padding: 24,
    paddingBottom: 40,
  },
  logo: {
    height: 60,
    alignSelf: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    color: "#0F172A",
  },
  subtitle: {
    textAlign: "center",
    color: "#64748B",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  amount: {
    fontSize: 32,
    fontWeight: "800",
    color: "#2563EB",
    textAlign: "center",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  label: {
    width: 90,
    color: "#64748B",
    fontSize: 14,
  },
  value: {
    flex: 1,
    color: "#0F172A",
    fontWeight: "600",
    fontSize: 13,
    flexWrap: "wrap",
    fontFamily: "monospace",
  },
  qrContainer: {
    alignItems: "center",
    marginTop: 28,
  },
  qrHint: {
    marginTop: 10,
    fontSize: 12,
    color: "#64748B",
  },
  footer: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 12,
    color: "#94A3B8",
  },
});
