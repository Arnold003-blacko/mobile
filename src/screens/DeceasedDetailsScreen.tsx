import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { usePurchaseFlow } from "../components/PurchaseFlowContext";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";
import IOSBackButton from "../components/IOSBackButton";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "DeceasedDetails"
>;

const GENDERS = ["Male", "Female"];
const RELATIONSHIPS = [
  "Father",
  "Mother",
  "Spouse",
  "Child",
  "Sibling",
  "Relative",
  "Other",
];

type DateField =
  | "dateOfBirth"
  | "dateOfDeath"
  | "expectedBurial";

export default function DeceasedDetailsScreen({
  route,
  navigation,
}: Props) {
  const {
    purchaseId,
    mode = "draft",
    paymentContext: routePaymentContext,
    flow = "PAY",
  } = route.params;

  const {
    state,
    setDeceasedDetails,
    setPaymentContext,
    clearFlow,
  } = usePurchaseFlow();

  const deceasedDetails = state.deceasedDetails;
  const paymentContext = state.paymentContext ?? routePaymentContext;

  const [inlineError, setInlineError] = useState<string | null>(null);

  const showInlineError = (message: string) => {
    setInlineError(message);
    setTimeout(() => setInlineError(null), 5000);
  };

  useEffect(() => {
    if (
      flow === "PAY" &&
      !state.paymentContext &&
      routePaymentContext
    ) {
      setPaymentContext(routePaymentContext);
    }
  }, [
    flow,
    routePaymentContext,
    state.paymentContext,
    setPaymentContext,
  ]);

  const [form, setForm] = useState({
    fullName: deceasedDetails?.fullName ?? "",
    gender: deceasedDetails?.gender ?? "",
    address: deceasedDetails?.address ?? "",
    relationship: deceasedDetails?.relationship ?? "",
    causeOfDeath: deceasedDetails?.causeOfDeath ?? "",
    funeralParlor: deceasedDetails?.funeralParlor ?? "",
    dateOfBirth: deceasedDetails?.dateOfBirth
      ? new Date(deceasedDetails.dateOfBirth)
      : null,
    dateOfDeath: deceasedDetails?.dateOfDeath
      ? new Date(deceasedDetails.dateOfDeath)
      : null,
    expectedBurial: deceasedDetails?.expectedBurial
      ? new Date(deceasedDetails.expectedBurial)
      : null,
  });

  const [activeDate, setActiveDate] =
    useState<DateField | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  const update = (key: keyof typeof form, value: any) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const required: (keyof typeof form)[] = [
      "fullName",
      "gender",
      "address",
      "relationship",
      "dateOfBirth",
      "dateOfDeath",
      "expectedBurial",
    ];

    for (const field of required) {
      if (!form[field]) {
        showInlineError(
          "Please complete all required fields before continuing."
        );
        return false;
      }
    }
    return true;
  };

  const serializeForm = () => ({
    fullName: form.fullName,
    gender: form.gender,
    address: form.address,
    relationship: form.relationship,
    causeOfDeath: form.causeOfDeath || undefined,
    funeralParlor: form.funeralParlor || undefined,
    dateOfBirth: form.dateOfBirth!.toISOString().split("T")[0],
    dateOfDeath: form.dateOfDeath!.toISOString().split("T")[0],
    expectedBurial:
      form.expectedBurial!.toISOString().split("T")[0],
  });

  const handleAction = async () => {
    if (isSaving) return;
    if (!validate()) return;

    setIsSaving(true);

    try {
      const payload = serializeForm();
      setDeceasedDetails(payload);

      if (flow === "PAY") {
        navigation.navigate("Checkout", {
          purchaseId,
          paymentContext: paymentContext!,
        });
        return;
      }

      if (flow === "REDEEM") {
        await api.post(
          `/purchases/${purchaseId}/deceased`,
          payload
        );

        clearFlow();
        navigation.reset({
          index: 0,
          routes: [{ name: "MainMenu" }],
        });
      }
    } catch (err) {
      console.error("Failed to save deceased details", err);
      showInlineError(
        "Unable to save details right now. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (d: Date | null) =>
    d ? d.toISOString().split("T")[0] : "Select date";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.keyboardView}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* iOS-style back arrow */}
        <SafeAreaView edges={["top"]} style={styles.headerContainer}>
          <IOSBackButton />
        </SafeAreaView>

        <Text style={styles.title}>Deceased Details</Text>
      <Text style={styles.subtitle}>
        {flow === "REDEEM"
          ? "Enter deceased details to redeem this purchase."
          : "Save details before proceeding to payment."}
      </Text>

      {inlineError && (
        <Text style={styles.inlineError}>{inlineError}</Text>
      )}

      <TextInput
        placeholder="Full name"
        placeholderTextColor="#000000"
        returnKeyType="next"
        value={form.fullName}
        onChangeText={(v) => update("fullName", v)}
        style={styles.input}
      />

      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={form.gender}
          onValueChange={(v) => update("gender", v)}
          style={{ color: "#000" }}
        >
          <Picker.Item label="Select gender" value="" />
          {GENDERS.map((g) => (
            <Picker.Item key={g} label={g} value={g} />
          ))}
        </Picker>
      </View>

      <TextInput
        placeholder="Address"
        placeholderTextColor="#000000"
        returnKeyType="next"
        value={form.address}
        onChangeText={(v) => update("address", v)}
        style={styles.input}
      />

      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={form.relationship}
          onValueChange={(v) => update("relationship", v)}
          style={{ color: "#000" }}
        >
          <Picker.Item label="Select relationship" value="" />
          {RELATIONSHIPS.map((r) => (
            <Picker.Item key={r} label={r} value={r} />
          ))}
        </Picker>
      </View>

      <TextInput
        placeholder="Cause of death (optional)"
        placeholderTextColor="#000000"
        returnKeyType="next"
        value={form.causeOfDeath}
        onChangeText={(v) => update("causeOfDeath", v)}
        style={styles.input}
      />

      <TextInput
        placeholder="Funeral parlor (optional)"
        placeholderTextColor="#000000"
        returnKeyType="done"
        blurOnSubmit={true}
        value={form.funeralParlor}
        onChangeText={(v) => update("funeralParlor", v)}
        onSubmitEditing={Keyboard.dismiss}
        style={styles.input}
      />

      {(
        [
          ["Date of birth", "dateOfBirth"],
          ["Date of death", "dateOfDeath"],
          ["Expected burial date", "expectedBurial"],
        ] as [string, DateField][]
      ).map(([label, key]) => (
        <TouchableOpacity
          key={key}
          style={styles.dateButton}
          onPress={() => setActiveDate(key)}
        >
          <Text style={styles.dateText}>
            {label}: {formatDate(form[key])}
          </Text>
        </TouchableOpacity>
      ))}

      {activeDate && (
        <DateTimePicker
          value={form[activeDate] ?? new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, date) => {
            setActiveDate(null);
            if (date) update(activeDate, date);
          }}
        />
      )}

      <TouchableOpacity
        style={[styles.cta, isSaving && { opacity: 0.6 }]}
        onPress={handleAction}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.ctaText}>
            {flow === "REDEEM"
              ? "Redeem & Save"
              : "Continue to Checkout"}
          </Text>
        )}
      </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  headerContainer: {
    paddingHorizontal: 4,
    paddingTop: 8,
    marginBottom: 4,
  },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 6 },
  subtitle: { color: "#64748B", marginBottom: 20 },
  inlineError: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    color: "#000",
  },
  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 12,
    overflow: "hidden",
  },
  dateButton: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  dateText: { color: "#0F172A" },
  cta: {
    marginTop: 20,
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: "center",
  },
  ctaText: { color: "#fff", fontWeight: "700" },
});
