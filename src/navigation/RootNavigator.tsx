import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SplashScreen from "../screens/SplashScreen";
import LoginScreen from "../screens/LoginScreen";
import RegistrationScreen from "../screens/RegistrationScreen";
import MainMenuScreen from "../screens/MainMenuScreen";
import PlansScreen from "../screens/PlansScreen";
import PaymentTypeScreen from "../components/PaymentTypeScreen";
import CheckoutScreen from "../screens/CheckoutScreen";
import PaymentSuccessScreen from "../screens/PaymentSuccessScreen";

// 🔑 STEP 2 SCREENS
import DeceasedDetailsScreen from "../screens/DeceasedDetailsScreen";
import NextOfKinScreen from "../screens/NextOfKinScreen";

// 🧾 PAYMENTS
import MyPaymentsScreen from "../screens/MyPaymentsScreen";
import PaymentReceiptScreen from "../screens/PaymentReceiptScreen";

// 👤 PROFILE
import ProfileScreen from "../screens/ProfileScreen";

// ℹ️ ABOUT / INFO SCREENS
import PrivacyPolicyScreen from "../screens/PrivacyPolicyScreen";
import TermsScreen from "../screens/TermsScreen";
import SupportScreen from "../screens/SupportScreen";

// ✅ PURCHASE FLOW CONTEXT
import { PurchaseFlowProvider } from "../components/PurchaseFlowContext";

/* =========================
   DOMAIN TYPES
========================= */

export type DeceasedDetailsPayload = {
  fullName: string;
  gender: string;
  address: string;
  relationship: string;
  causeOfDeath?: string;
  funeralParlor?: string;
  dateOfBirth: string;
  dateOfDeath: string;
  expectedBurial: string;
};

export type PaymentContext =
  | "IMMEDIATE_GRAVE"
  | "FUTURE_GRAVE"
  | "PLAN_PAYMENT";

export type PurchaseFlow = "PAY" | "REDEEM";

/* =========================
   ROOT STACK PARAMS
========================= */

export type RootStackParamList = {
  Splash: undefined;

  Login: { email?: string } | undefined;
  Register: undefined;

  // MAIN
  MainMenu: undefined;
  Plans: undefined;

  PaymentType: {
    productId: string;
  };

  /* =========================
     DECEASED DETAILS
     flow IS OPTIONAL — LOGIC DECIDES
  ========================= */

  DeceasedDetails: {
    purchaseId: string;
    flow?: PurchaseFlow; // ✅ OPTIONAL (CRITICAL FIX)
    paymentContext?: PaymentContext;
    mode?: "draft" | "confirm";
    deceasedDetails?: DeceasedDetailsPayload;
  };

  /* =========================
     NEXT OF KIN
  ========================= */

  NextOfKin: {
    purchaseId: string;
    amount?: number;
  };

  /* =========================
     CHECKOUT
  ========================= */

  Checkout: {
    paymentContext: PaymentContext;
    purchaseId: string;
    amount?: number;
    deceasedDetails?: DeceasedDetailsPayload;
  };

  /* =========================
     PAYMENT SUCCESS
  ========================= */

  PaymentSuccess: {
    paymentContext?: PaymentContext;
    purchaseId?: string;
    deceasedDetails?: DeceasedDetailsPayload;
  };

  /* =========================
     PAYMENTS HISTORY
  ========================= */

  MyPayments: undefined;

  PaymentReceipt: {
    paymentId: string;
  };

  /* =========================
     PROFILE
  ========================= */

  Profile: undefined;

  /* =========================
     ABOUT / INFO
  ========================= */

  PrivacyPolicy: undefined;
  Terms: undefined;
  Support: undefined;
};

const Stack =
  createNativeStackNavigator<RootStackParamList>();

/* =========================
   NAVIGATOR
========================= */

export default function RootNavigator() {
  return (
    <PurchaseFlowProvider>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: "fade",
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegistrationScreen} />
        <Stack.Screen name="MainMenu" component={MainMenuScreen} />
        <Stack.Screen name="Plans" component={PlansScreen} />

        <Stack.Screen
          name="PaymentType"
          component={PaymentTypeScreen}
        />

        <Stack.Screen
          name="DeceasedDetails"
          component={DeceasedDetailsScreen}
        />

        <Stack.Screen
          name="NextOfKin"
          component={NextOfKinScreen}
        />

        <Stack.Screen
          name="Checkout"
          component={CheckoutScreen}
        />

        <Stack.Screen
          name="PaymentSuccess"
          component={PaymentSuccessScreen}
        />

        <Stack.Screen
          name="MyPayments"
          component={MyPaymentsScreen}
        />

        <Stack.Screen
          name="PaymentReceipt"
          component={PaymentReceiptScreen}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
        />

        <Stack.Screen
          name="PrivacyPolicy"
          component={PrivacyPolicyScreen}
        />

        <Stack.Screen
          name="Terms"
          component={TermsScreen}
        />

        <Stack.Screen
          name="Support"
          component={SupportScreen}
        />
      </Stack.Navigator>
    </PurchaseFlowProvider>
  );
}
