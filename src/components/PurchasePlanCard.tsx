import React, { useRef, useEffect } from "react";
import { View, Text, Pressable, Animated } from "react-native";

type Props = {
  plan: {
    status: string;
    redeemedAt?: string | null;
    totalAmount: number;
    paidAmount: number;
    balance: number;

    product?: {
      title: string;
    } | null;

    yearPlan?: {
      name: string;
      months: number;
    } | null;
  };

  // ✅ State-driven
  completed?: boolean;
  readyToRedeem?: boolean;
  pending?: boolean;

  // ✅ Optional actions
  onPay?: () => void;
  onRedeem?: () => void;

  // ⚠️ Backward compatibility
  mode?: "pay" | "redeem" | "redeemed";
};

export function PurchasePlanCard({
  plan,
  completed,
  readyToRedeem,
  pending = false,
  onPay,
  onRedeem,
  mode,
}: Props) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  const progress =
    plan.totalAmount > 0
      ? plan.paidAmount / plan.totalAmount
      : 0;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: true, // ✅ now valid
    }).start();
  }, [progress]);

  // ✅ Single source of truth for state
  const isCompleted = completed || mode === "redeemed";
  const isReadyToRedeem = readyToRedeem || mode === "redeem";
  const isPayable = onPay && !isCompleted && !isReadyToRedeem;

  const borderColor = isCompleted ? "#16A34A" : "#E5E7EB";

  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 2,
        borderColor,
      }}
    >
      <Text style={{ fontWeight: "600", fontSize: 16 }}>
        {plan.product?.title ?? "Unnamed Section"}
      </Text>

      <Text style={{ fontSize: 12, color: "#555" }}>
        {plan.yearPlan
          ? `${plan.yearPlan.name} • ${plan.yearPlan.months} months`
          : "One-time payment"}
      </Text>

      {/* PROGRESS BAR */}
      <View
        style={{
          height: 8,
          backgroundColor: "#E5E7EB",
          borderRadius: 4,
          marginVertical: 8,
          overflow: "hidden",
        }}
      >
        <Animated.View
          style={{
            height: 8,
            backgroundColor: "#2563EB",
            borderRadius: 4,
            transform: [{ scaleX: progressAnim }],
            transformOrigin: "left",
          }}
        />
      </View>

      <Text style={{ fontSize: 12, color: "#64748B" }}>
        {Math.round(progress * 100)}% paid
      </Text>

      {/* 💳 PAY */}
      {isPayable && (
        <Pressable
          onPress={onPay}
          disabled={pending}
          style={{
            marginTop: 12,
            backgroundColor: pending ? "#ccc" : "#2563EB",
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", textAlign: "center" }}>
            {pending ? "Processing..." : "Make Payment"}
          </Text>
        </Pressable>
      )}

      {/* 🔵 REDEEM */}
      {isReadyToRedeem && onRedeem && (
        <Pressable
          onPress={onRedeem}
          style={{
            marginTop: 12,
            paddingVertical: 10,
            borderRadius: 8,
            backgroundColor: "#F59E0B",
          }}
        >
          <Text style={{ color: "#fff", textAlign: "center" }}>
            Redeem
          </Text>
        </Pressable>
      )}

      {/* 🟢 COMPLETED */}
      {isCompleted && (
        <Text
          style={{
            marginTop: 12,
            color: "#16A34A",
            fontWeight: "600",
          }}
        >
          Redeemed ✓
        </Text>
      )}
    </View>
  );
}
