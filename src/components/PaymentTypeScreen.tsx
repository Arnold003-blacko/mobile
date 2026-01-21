// Highest order of payment screen
import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  usePaymentType,
  PurchaseType,
  PaymentPlan,
  YearPlan,
} from "./usePaymentType";

import PlanCard from "./PlanCard";
import IOSBackButton from "./IOSBackButton";

const { width } = Dimensions.get("window");

type Props = NativeStackScreenProps<
  RootStackParamList,
  "PaymentType"
>;

export default function PaymentTypeScreen({ route, navigation }: Props) {
  const productId = route.params?.productId;

  if (!productId) {
    return (
      <View style={styles.loader}>
        <Text style={styles.muted}>Missing product information</Text>
      </View>
    );
  }

  const {
    purchaseType,
    paymentPlan,
    selectedPlanId,
    plans,
    loading,
    submitting,
    setPurchaseType,
    setPaymentPlan,
    setSelectedPlanId,
    recommendedPlanId,
    canContinue,
    continueFlow,
  } = usePaymentType(productId, navigation);

  /* =====================================================
     🔒 ENFORCE BUSINESS RULE
     Immediate Need → Pay in Full only
  ===================================================== */
  useEffect(() => {
    if (purchaseType === "IMMEDIATE") {
      if (paymentPlan !== "FULL") {
        setPaymentPlan("FULL");
        setSelectedPlanId(null);
      }
    }
  }, [purchaseType]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color="#1E5EFF" />
      </View>
    );
  }

  const isImmediate = purchaseType === "IMMEDIATE";
  const isFuture = purchaseType === "FUTURE";
  const hasPlans = plans.length > 0;

  /* =====================================================
     ✅ DETERMINE PAYMENT CONTEXT
  ===================================================== */
  const paymentContext =
    purchaseType === "IMMEDIATE"
      ? "IMMEDIATE_GRAVE"
      : paymentPlan === "INSTALLMENTS"
      ? "FUTURE_GRAVE"
      : "PLAN_PAYMENT";

  /* =====================================================
     ✅ CONTINUE
  ===================================================== */
  const handleContinue = () => {
    continueFlow(paymentContext);
  };

  return (
    <View style={styles.container}>
      {/* iOS-style back arrow */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <IOSBackButton />
      </SafeAreaView>

      {/* HEADER */}
      <Text style={styles.title}>A gentle step forward</Text>
      <Text style={styles.subtitle}>
        A small step now can bring peace of mind for the future.
      </Text>

      {/* PURPOSE */}
      <Text style={styles.section}>Who is this for?</Text>
      <View style={styles.row}>
        <ChoiceCard
          label="Immediate Need"
          selected={purchaseType === "IMMEDIATE"}
          onPress={() => setPurchaseType("IMMEDIATE")}
        />
        <ChoiceCard
          label="Planning Ahead"
          selected={purchaseType === "FUTURE"}
          onPress={() => setPurchaseType("FUTURE")}
        />
      </View>

      {/* PAYMENT MODE */}
      <Text style={styles.section}>How would you like to pay?</Text>
      <View style={styles.row}>
        <ChoiceCard
          label="Pay in Full"
          selected={paymentPlan === "FULL"}
          onPress={() => setPaymentPlan("FULL")}
        />

        <ChoiceCard
          label="Pay Monthly"
          selected={paymentPlan === "INSTALLMENTS"}
          disabled={isImmediate || !hasPlans}
          onPress={() => setPaymentPlan("INSTALLMENTS")}
        />
      </View>

      {/* 🟢 SOFT UX MESSAGE FOR NO PLANS */}
      {!hasPlans && isFuture && (
        <Text style={styles.helperText}>
          This product is available as a once-off payment only.
        </Text>
      )}

      {isImmediate && (
        <Text style={styles.helperText}>
          Monthly plans are available when planning ahead.
        </Text>
      )}

      {/* INSTALLMENT PLANS */}
      {paymentPlan === "INSTALLMENTS" && isFuture && hasPlans && (
        <>
          <Text style={styles.section}>Choose a plan</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 20 }}
          >
            {plans.map((plan: YearPlan) => (
              <View key={plan.id} style={{ width: width * 0.75 }}>
                <PlanCard
                  plan={plan}
                  selected={selectedPlanId === plan.id}
                  recommended={plan.id === recommendedPlanId}
                  onPress={() => setSelectedPlanId(plan.id)}
                />
              </View>
            ))}
          </ScrollView>
        </>
      )}

      <TouchableOpacity
        style={[
          styles.cta,
          !canContinue && styles.ctaDisabled,
        ]}
        disabled={!canContinue || submitting}
        onPress={handleContinue}
      >
        <Text style={styles.ctaText}>
          {submitting ? "Please wait…" : "Continue gently"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------------------------- */
/* REUSABLE CARD */
/* ---------------------------------- */
function ChoiceCard({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={!disabled ? onPress : undefined}
      activeOpacity={0.85}
      style={[
        styles.choiceCard,
        selected && styles.choiceCardSelected,
        disabled && styles.choiceCardDisabled,
      ]}
    >
      <Text
        style={[
          styles.choiceTitle,
          selected && styles.choiceTitleSelected,
          disabled && styles.choiceTitleDisabled,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/* ---------------------------------- */
/* STYLES */
/* ---------------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FF",
    padding: 20,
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
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 6,
  },
  subtitle: {
    color: "#64748B",
    marginBottom: 28,
    fontSize: 15,
  },
  section: {
    marginTop: 22,
    marginBottom: 12,
    fontWeight: "600",
    color: "#1E293B",
    fontSize: 15,
  },
  row: {
    flexDirection: "row",
    gap: 14,
  },
  choiceCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: "center",
    shadowColor: "#1E5EFF",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  choiceCardSelected: {
    backgroundColor: "#EEF3FF",
    borderWidth: 1,
    borderColor: "#1E5EFF",
  },
  choiceCardDisabled: {
    opacity: 0.4,
  },
  choiceTitle: {
    fontWeight: "600",
    color: "#334155",
  },
  choiceTitleSelected: {
    color: "#1E5EFF",
  },
  choiceTitleDisabled: {
    color: "#94A3B8",
  },
  helperText: {
    marginTop: 8,
    fontSize: 13,
    color: "#64748B",
  },
  cta: {
    marginTop: "auto",
    backgroundColor: "#1E5EFF",
    paddingVertical: 18,
    borderRadius: 22,
    alignItems: "center",
    shadowColor: "#1E5EFF",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  ctaDisabled: {
    opacity: 0.5,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  muted: {
    color: "#64748B",
  },
});
