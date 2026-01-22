import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import api from "../api/api";
import { SafeAreaView } from "react-native-safe-area-context";
import IOSBackButton from "../components/IOSBackButton";

/* =========================
   NAV TYPES
========================= */

type Props = NativeStackScreenProps<
  RootStackParamList,
  "MyPayments"
>;

/* =========================
   TYPES
========================= */

type Payment = {
  id: string;
  amount: string;
  currency: string;
  method: string;
  status: string;
  reference: string;
  createdAt: string;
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

const formatAmount = (amount: string, currency: string) =>
  `${currency} ${Number(amount).toFixed(2)}`;

/* =========================
   SKELETON CARD
========================= */

function PaymentSkeleton() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonRow} />
      <View style={styles.skeletonLine} />
      <View style={[styles.skeletonLine, { width: "60%" }]} />
      <View style={styles.skeletonButton} />
    </View>
  );
}

/* =========================
   SCREEN
========================= */

export default function MyPaymentsScreen({
  navigation,
}: Props) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /* =========================
     FETCH PAYMENTS
  ========================= */

  const fetchPayments = useCallback(async () => {
    try {
      if (!refreshing) setLoading(true);
      const res = await api.get("/payments/my");
      setPayments(res.data);
    } catch (err) {
      console.error("Failed to load payments");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [refreshing]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  /* =========================
     GROUP BY DATE
  ========================= */

  const grouped = payments.reduce<Record<string, Payment[]>>(
    (acc, p) => {
      const key = formatDate(p.createdAt);
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    },
    {},
  );

  const sections = Object.entries(grouped);

  /* =========================
     RENDER
  ========================= */

  return (
    <View style={styles.container}>
      {/* iOS-style Back Button */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <IOSBackButton />
      </SafeAreaView>
      
      <Text style={styles.header}>My Payments</Text>

      {loading ? (
        <>
          <PaymentSkeleton />
          <PaymentSkeleton />
          <PaymentSkeleton />
        </>
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(item) => item[0]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchPayments();
              }}
              tintColor="#2563EB"
            />
          }
          renderItem={({ item }) => {
            const [date, items] = item;

            return (
              <View style={styles.section}>
                <Text style={styles.date}>{date}</Text>

                {items.map((payment) => (
                  <View key={payment.id} style={styles.card}>
                    <View style={styles.topRow}>
                      <Text style={styles.amount}>
                        {formatAmount(
                          payment.amount,
                          payment.currency,
                        )}
                      </Text>

                      <View
                        style={[
                          styles.badge,
                          payment.status === "SUCCESS"
                            ? styles.success
                            : styles.pending,
                        ]}
                      >
                        <Text style={styles.badgeText}>
                          {payment.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.meta}>
                      {payment.method}
                    </Text>
                    <Text style={styles.meta}>
                      Ref: {payment.reference}
                    </Text>

                    <TouchableOpacity
                      style={styles.receiptBtn}
                      onPress={() =>
                        navigation.navigate(
                          "PaymentReceipt",
                          { paymentId: payment.id },
                        )
                      }
                    >
                      <Text style={styles.receiptText}>
                        View Receipt
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No payments found
            </Text>
          }
        />
      )}
    </View>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 16,
  },
  headerContainer: {
    paddingHorizontal: 4,
    paddingTop: 8,
    marginBottom: 4,
  },
  header: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 18,
    marginBottom: 12,
  },

  section: {
    marginBottom: 24,
  },

  date: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2563EB",
    marginBottom: 10,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  amount: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  success: {
    backgroundColor: "#2563EB",
  },

  pending: {
    backgroundColor: "#94A3B8",
  },

  meta: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
  },

  receiptBtn: {
    marginTop: 14,
    alignSelf: "flex-start",
    backgroundColor: "#2563EB",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
  },

  receiptText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  empty: {
    textAlign: "center",
    marginTop: 100,
    color: "#64748B",
  },

  /* =========================
     SKELETONS
  ========================= */

  skeletonCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },

  skeletonRow: {
    height: 20,
    width: "50%",
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
    marginBottom: 10,
  },

  skeletonLine: {
    height: 14,
    width: "80%",
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
    marginBottom: 8,
  },

  skeletonButton: {
    height: 36,
    width: 120,
    backgroundColor: "#DBEAFE",
    borderRadius: 20,
    marginTop: 10,
  },
});
