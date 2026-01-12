import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.subtitle}>
          Your privacy matters to us. This policy explains how we
          collect, use, and protect your information.
        </Text>

        {/* INTRO */}
        <Text style={styles.paragraph}>
          This Privacy Policy describes how we collect, use, store,
          and protect your personal information when you use our
          mobile application and related services. By using this
          application, you agree to the practices described in this
          policy.
        </Text>

        {/* SECTION 1 */}
        <Text style={styles.sectionTitle}>
          1. Information We Collect
        </Text>
        <Text style={styles.paragraph}>
          We may collect the following types of information:
        </Text>
        <Text style={styles.bullet}>
          • Personal details such as your name, phone number, email
          address, and login credentials.
        </Text>
        <Text style={styles.bullet}>
          • Purchase and payment information, including Purchase IDs,
          payment status, and transaction references.
        </Text>
        <Text style={styles.bullet}>
          • Deceased details provided during grave redemption.
        </Text>
        <Text style={styles.bullet}>
          • Device and usage information necessary for app security
          and performance.
        </Text>

        {/* SECTION 2 */}
        <Text style={styles.sectionTitle}>
          2. How We Use Your Information
        </Text>
        <Text style={styles.paragraph}>
          Your information is used strictly to provide and improve
          our services. This includes:
        </Text>
        <Text style={styles.bullet}>
          • Creating and managing your account.
        </Text>
        <Text style={styles.bullet}>
          • Processing grave purchases, payment plans, and service
          hires.
        </Text>
        <Text style={styles.bullet}>
          • Verifying payments and enabling grave redemption.
        </Text>
        <Text style={styles.bullet}>
          • Providing customer support and resolving disputes.
        </Text>

        {/* SECTION 3 */}
        <Text style={styles.sectionTitle}>
          3. Payments (PayNow & EcoCash)
        </Text>
        <Text style={styles.paragraph}>
          Payments made through the app are processed securely via
          trusted third-party providers such as PayNow and EcoCash.
        </Text>
        <Text style={styles.paragraph}>
          We do not store your mobile money PINs, bank card details,
          or sensitive payment credentials. Payment providers handle
          all sensitive financial data directly.
        </Text>

        {/* SECTION 4 */}
        <Text style={styles.sectionTitle}>
          4. Purchase IDs & Receipts
        </Text>
        <Text style={styles.paragraph}>
          Each purchase generates a unique Purchase ID. This ID is
          used to track payments, manage installment plans, and
          redeem graves. You are responsible for keeping your
          Purchase ID safe.
        </Text>

        {/* SECTION 5 */}
        <Text style={styles.sectionTitle}>
          5. Data Sharing & Disclosure
        </Text>
        <Text style={styles.paragraph}>
          We do not sell or rent your personal information to third
          parties. Your data may only be shared when required:
        </Text>
        <Text style={styles.bullet}>
          • To process payments through approved payment providers.
        </Text>
        <Text style={styles.bullet}>
          • To comply with legal or regulatory obligations.
        </Text>
        <Text style={styles.bullet}>
          • To protect our users, services, and legal rights.
        </Text>

        {/* SECTION 6 */}
        <Text style={styles.sectionTitle}>
          6. Data Security
        </Text>
        <Text style={styles.paragraph}>
          We implement appropriate technical and organizational
          measures to protect your personal data against
          unauthorized access, loss, or misuse. However, no system
          can guarantee absolute security.
        </Text>

        {/* SECTION 7 */}
        <Text style={styles.sectionTitle}>
          7. Data Accuracy & Responsibility
        </Text>
        <Text style={styles.paragraph}>
          You are responsible for ensuring that all information you
          provide, including deceased details, is accurate and
          complete. We are not liable for issues arising from
          incorrect information submitted by users.
        </Text>

        {/* SECTION 8 */}
        <Text style={styles.sectionTitle}>
          8. Data Retention
        </Text>
        <Text style={styles.paragraph}>
          We retain your information only for as long as necessary
          to fulfill the purposes outlined in this policy, comply
          with legal requirements, and maintain proper records.
        </Text>

        {/* SECTION 9 */}
        <Text style={styles.sectionTitle}>
          9. Your Rights
        </Text>
        <Text style={styles.paragraph}>
          You have the right to request access to your personal
          information, request corrections, or ask questions about
          how your data is used, subject to applicable laws.
        </Text>

        {/* SECTION 10 */}
        <Text style={styles.sectionTitle}>
          10. Policy Updates
        </Text>
        <Text style={styles.paragraph}>
          We may update this Privacy Policy from time to time.
          Continued use of the application indicates acceptance of
          the latest version.
        </Text>

        {/* FOOTER */}
        <Text style={styles.footer}>
          If you have any questions about this Privacy Policy or how
          your information is handled, please contact our support
          team using the details provided in the app.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/* =========================
   STYLES
========================= */

const PRIMARY = "#2563EB";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: PRIMARY,
    marginTop: 20,
    marginBottom: 6,
  },

  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    color: "#334155",
    marginBottom: 10,
  },

  bullet: {
    fontSize: 14,
    lineHeight: 22,
    color: "#334155",
    marginBottom: 6,
    marginLeft: 4,
  },

  footer: {
    marginTop: 30,
    fontSize: 13,
    color: "#475569",
    lineHeight: 20,
  },
});
