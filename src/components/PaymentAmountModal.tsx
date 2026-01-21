import React, { useState, useEffect } from "react";
import { Modal, View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import IOSBackButton from "./IOSBackButton";

/* =========================
   TYPES
========================= */
type Purchase = {
  id: string;
  balance: number;
  prefillAmount?: number;
};

type PaymentAmountModalProps = {
  visible: boolean;
  onClose: () => void;
  purchase: Purchase;
  onConfirm: (amount: number) => void;
};

export function PaymentAmountModal({
  visible,
  onClose,
  purchase,
  onConfirm,
}: PaymentAmountModalProps) {
  const [amount, setAmount] = useState<string>("");

  /* =========================
     PREFILL LOGIC (AUTHORITATIVE)
  ========================= */
  useEffect(() => {
    if (!visible) {
      setAmount("");
      return;
    }

    if (purchase?.prefillAmount && purchase.prefillAmount > 0) {
      setAmount(String(purchase.prefillAmount));
    } else {
      setAmount("");
    }
  }, [purchase, visible]);

  /* =========================
     SANITIZATION
  ========================= */
  const sanitized = amount.replace(/[^0-9.]/g, "").trim();
  const numericAmount = Number(sanitized);

  const isInvalid =
    !sanitized ||
    Number.isNaN(numericAmount) ||
    numericAmount <= 0 ||
    numericAmount > purchase.balance;

  const handleConfirm = () => {
    if (isInvalid) return; // ✅ defensive guard
    onConfirm(numericAmount);
  };

  return (
    <Modal transparent visible={visible} animationType="slide">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.4)",
          padding: 16,
        }}
      >
        <View
          style={{
            backgroundColor: "#fff",
            borderRadius: 12,
            padding: 20,
          }}
        >
          {/* iOS-style Back Button */}
          <View style={styles.backButtonContainer}>
            <IOSBackButton onPress={onClose} />
          </View>
          
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              marginBottom: 6,
            }}
          >
            Enter amount to pay
          </Text>

          <Text
            style={{
              fontSize: 12,
              color: "#6B7280",
              marginBottom: 12,
            }}
          >
            Remaining balance: {purchase.balance}
          </Text>

          <TextInput
            keyboardType="decimal-pad"
            placeholder="Amount"
            value={amount}
            onChangeText={setAmount}
            style={{
              borderWidth: 1,
              borderColor: "#E5E7EB",
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
            }}
          />

          {isInvalid && (
            <Text style={{ color: "red", marginBottom: 12 }}>
              Enter a valid amount (greater than 0 and ≤{" "}
              {purchase.balance})
            </Text>
          )}

          <View style={{ flexDirection: "row" }}>
            <Pressable
              onPress={onClose}
              style={{
                flex: 1,
                padding: 12,
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 8,
                marginRight: 8,
              }}
            >
              <Text style={{ textAlign: "center" }}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleConfirm}
              disabled={isInvalid}
              style={{
                flex: 1,
                padding: 12,
                backgroundColor: isInvalid ? "#ccc" : "#2563EB",
                borderRadius: 8,
              }}
            >
              <Text style={{ textAlign: "center", color: "#fff" }}>
                Pay
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backButtonContainer: {
    marginBottom: 8,
    marginTop: -4,
  },
});
