import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  NavigationProp,
} from "@react-navigation/native";

import api from "../api/api";
import { PurchasePlanCard } from "../components/PurchasePlanCard";
import RedeemModal from "../components/RedeemModal";
import IOSBackButton from "../components/IOSBackButton";
import { RootStackParamList } from "../navigation/RootNavigator";

/* =========================
   TYPES
========================= */

type Purchase = {
  id: string;
  status: string;
  totalAmount: number;
  paidAmount: number;
  balance: number;
  redeemedAt?: string | null;
  product?: { title: string } | null;
  yearPlan?: { name: string; months: number } | null;
};

type TabKey = "ALL" | "ONGOING" | "PAID" | "REDEEMED";

/* =========================
   SKELETONS (ANIMATED)
========================= */

function SkeletonBox({
  width,
  height,
  radius = 12,
  style,
}: {
  width: number | string;
  height: number;
  radius?: number;
  style?: any;
}) {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.4,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: "#E5E7EB",
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

function PlansSkeleton() {
  return (
    <View>
      {/* Tabs */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        {[1, 2, 3, 4].map((i) => (
          <SkeletonBox key={i} width={70} height={28} radius={16} />
        ))}
      </View>

      {/* Redeem Button */}
      <SkeletonBox
        width="100%"
        height={80}
        radius={20}
        style={{ marginBottom: 24 }}
      />

      {/* Cards */}
      {[1, 2, 3].map((i) => (
        <View key={i} style={{ marginBottom: 20 }}>
          <SkeletonBox width="100%" height={120} radius={22} />
        </View>
      ))}
    </View>
  );
}

/* =========================
   SCREEN
========================= */

export default function PlansScreen() {
  const navigation =
    useNavigation<NavigationProp<RootStackParamList>>();

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedPurchase, setSelectedPurchase] =
    useState<(Purchase & { prefillAmount: number }) | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("ALL");

  /* =========================
     FETCH
  ========================= */

  const fetchPurchases = async () => {
    try {
      const res = await api.get("/purchases/my");

      const normalized: Purchase[] = res.data.map(
        (p: any) => ({
          ...p,
          totalAmount: Number(p.totalAmount) || 0,
          paidAmount: Number(p.paidAmount) || 0,
          balance: Number(p.balance) || 0,
        })
      );

      setPurchases(normalized);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  /* =========================
     HELPERS
  ========================= */

  const getDefaultAmount = (purchase: Purchase) => {
    if (!purchase.yearPlan?.months) return purchase.balance;

    const monthly =
      Math.round(
        (purchase.totalAmount / purchase.yearPlan.months) * 100
      ) / 100;

    return Math.min(monthly, purchase.balance);
  };

  /* =========================
     ACTIONS
  ========================= */

  const handlePay = (purchase: Purchase) => {
    if (purchase.balance <= 0) return;

    setSelectedPurchase({
      ...purchase,
      prefillAmount: getDefaultAmount(purchase),
    });

    setShowModal(true);
  };

  const handleConfirmAmount = (amount: number) => {
    if (!selectedPurchase) return;

    setShowModal(false);
    setPendingId(selectedPurchase.id);

    navigation.navigate("Checkout", {
      purchaseId: selectedPurchase.id,
      amount,
      paymentContext: "PLAN_PAYMENT",
    });
  };

  const handleRedeem = () => {
    setShowRedeemModal(true);
  };

  /* =========================
     GROUPING
  ========================= */

  const ongoing = purchases.filter(
    (p) =>
      (p.status === "PENDING_PAYMENT" ||
        p.status === "PARTIALLY_PAID") &&
      p.balance > 0
  );

  const readyToRedeem = purchases.filter(
    (p) => p.status === "PAID" && !p.redeemedAt
  );

  const redeemed = purchases.filter(
    (p) => p.status === "PAID" && !!p.redeemedAt
  );

  const visible =
    activeTab === "ONGOING"
      ? ongoing
      : activeTab === "PAID"
      ? readyToRedeem
      : activeTab === "REDEEMED"
      ? redeemed
      : [...ongoing, ...readyToRedeem, ...redeemed];

  /* =========================
     RENDER
  ========================= */

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <PlansSkeleton />
        ) : (
          <>
            {/* TABS */}
            <View style={styles.tabs}>
              {["ALL", "ONGOING", "PAID", "REDEEMED"].map((key) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => setActiveTab(key as TabKey)}
                  style={[
                    styles.tab,
                    activeTab === key && styles.activeTab,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === key && styles.activeTabText,
                    ]}
                  >
                    {key}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* REDEEM */}
            <TouchableOpacity
              style={styles.redeemButton}
              onPress={handleRedeem}
            >
              <Text style={styles.redeemTitle}>Redeem a Grave</Text>
              <Text style={styles.redeemSubtitle}>
                Use a Purchase ID to redeem a fully paid plan
              </Text>
            </TouchableOpacity>

            {visible.map((p) => (
              <View key={p.id} style={{ position: "relative" }}>
                {p.redeemedAt && (
                  <View style={styles.redeemedBadge}>
                    <Text style={styles.redeemedText}>REDEEMED</Text>
                    <Text style={styles.redeemedDate}>
                      Redeemed on{" "}
                      {new Date(p.redeemedAt).toLocaleDateString()}
                    </Text>
                  </View>
                )}

                <PurchasePlanCard
                  plan={p}
                  onPay={p.balance > 0 ? () => handlePay(p) : undefined}
                  pending={pendingId === p.id}
                  completed={!!p.redeemedAt}
                  readyToRedeem={p.status === "PAID" && !p.redeemedAt}
                />
              </View>
            ))}
          </>
        )}

        {selectedPurchase && (
          <PaymentAmountModal
            visible={showModal}
            purchase={selectedPurchase}
            onClose={() => setShowModal(false)}
            onConfirm={handleConfirmAmount}
          />
        )}

        <RedeemModal
          visible={showRedeemModal}
          onClose={() => setShowRedeemModal(false)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

/* =========================
   PAYMENT AMOUNT MODAL
========================= */

function PaymentAmountModal({
  visible,
  purchase,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  purchase: Purchase & { prefillAmount: number };
  onConfirm: (amount: number) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (visible) {
      setAmount(String(purchase.prefillAmount));
    }
  }, [visible, purchase.prefillAmount]);

  const balance = Number(purchase.balance) || 0;
  const numeric = Number(amount);

  const error = useMemo(() => {
    if (!numeric || numeric <= 0)
      return "Amount must be greater than zero";
    if (numeric > balance)
      return "Amount cannot exceed balance";
    return null;
  }, [numeric, balance]);

  return (
    <Modal transparent visible={visible}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          {/* iOS-style Back Button */}
          <View style={styles.backButtonContainer}>
            <IOSBackButton onPress={onClose} />
          </View>
          
          <Text style={styles.modalTitle}>Payment Amount</Text>

          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            style={styles.input}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={!!error}
              onPress={() => onConfirm(numeric)}
              style={[
                styles.confirmBtn,
                !!error && { opacity: 0.4 },
              ]}
            >
              <Text style={styles.confirmText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16 },

  tabs: { flexDirection: "row", gap: 8, marginBottom: 14 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#E5E7EB",
  },
  activeTab: { backgroundColor: "#2563EB" },
  tabText: { color: "#374151" },
  activeTabText: { color: "#fff" },

  redeemButton: {
    backgroundColor: "#2563EB",
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 24,
  },

  redeemTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  redeemSubtitle: { color: "#DBEAFE", fontSize: 13 },

  redeemedBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#16A34A",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 10,
  },
  redeemedText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  redeemedDate: { color: "#DCFCE7", fontSize: 10 },

  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    padding: 22,
    borderRadius: 20,
    width: "90%",
  },
  backButtonContainer: {
    marginBottom: 8,
    marginTop: -4,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  error: { color: "#DC2626", fontSize: 12, marginBottom: 8 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  cancelText: { color: "#64748B", fontWeight: "600" },
  confirmBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  confirmText: { color: "#fff", fontWeight: "700" },
});
