import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsAndConditionsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Terms & Conditions</Text>
        <Text style={styles.subtitle}>
          Please read these terms carefully before using our services
        </Text>

        <Text style={styles.paragraph}>
          These Terms and Conditions govern the purchase, payment,
          allocation, and redemption of burial space and related
          services provided by Etosha Cemetry and Crematorium (Pvt) Ltd
             . By using this application or any of our
          services, you agree to be bound by these terms.
        </Text>

        {/* 1 */}
        <Text style={styles.sectionTitle}>1. Ownership of Cemetery</Text>
        <Text style={styles.paragraph}>
          All cemetery land, graves, and burial spaces remain the
          property of Isihlobo Esiseduze Shelter Incorporated (Pvt) Ltd.
          No ownership of land is transferred to the purchaser.
        </Text>

        {/* 2 */}
        <Text style={styles.sectionTitle}>2. Right of Burial</Text>
        <Text style={styles.paragraph}>
          Purchase grants the right of burial only, subject to full
          compliance with these terms and applicable cemetery rules.
        </Text>

        {/* 3 */}
        <Text style={styles.sectionTitle}>3. Purchase Eligibility</Text>
        <Text style={styles.paragraph}>
          Burial rights may be purchased by individuals for themselves
          or on behalf of family members or dependents.
        </Text>

        {/* 4 */}
        <Text style={styles.sectionTitle}>4. Payment Options</Text>
        <Text style={styles.paragraph}>
          Graves may be paid for either in full or through approved
          installment payment plans as offered by the company.
        </Text>

        {/* 5 */}
        <Text style={styles.sectionTitle}>5. Installment Plans</Text>
        <Text style={styles.paragraph}>
          Installment plans must be honored in full. Failure to keep up
          with payments may delay or suspend burial rights.
        </Text>

        {/* 6 */}
        <Text style={styles.sectionTitle}>6. Minimum Payments</Text>
        <Text style={styles.paragraph}>
          Minimum installment amounts are determined by the selected
          plan and must be adhered to strictly.
        </Text>

        {/* 7 */}
        <Text style={styles.sectionTitle}>7. Payment Platforms</Text>
        <Text style={styles.paragraph}>
          Payments are processed through PayNow and EcoCash. The company
          is not responsible for downtime or errors caused by third-party
          payment platforms.
        </Text>

        {/* 8 */}
        <Text style={styles.sectionTitle}>8. Failed or Expired Payments</Text>
        <Text style={styles.paragraph}>
          Failed or expired payments do not result in burial rights and
          must be retried until full settlement is achieved.
        </Text>

        {/* 9 */}
        <Text style={styles.sectionTitle}>9. Purchase ID</Text>
        <Text style={styles.paragraph}>
          Every transaction generates a unique Purchase ID. This ID is
          required for all payment tracking, support requests, and
          redemption processes.
        </Text>

        {/* 10 */}
        <Text style={styles.sectionTitle}>10. Redemption Condition</Text>
        <Text style={styles.paragraph}>
          A grave may only be redeemed once it has been fully paid.
          Partial payments do not qualify for burial.
        </Text>

        {/* 11 */}
        <Text style={styles.sectionTitle}>11. Single Redemption</Text>
        <Text style={styles.paragraph}>
          Each grave can only be redeemed once. Once redeemed, it is
          permanently assigned and cannot transferred.
        </Text>

        {/* 12 */}
        <Text style={styles.sectionTitle}>12. Deceased Information</Text>
        <Text style={styles.paragraph}>
          Accurate deceased details must be provided at redemption.
          Errors or false information remain the responsibility of the
          purchaser.
        </Text>

        {/* 13 */}
        <Text style={styles.sectionTitle}>13. Cemetery Regulations</Text>
        <Text style={styles.paragraph}>
          All burials must comply with cemetery regulations, municipal
          bylaws, and public health requirements.
        </Text>

        {/* 14 */}
        <Text style={styles.sectionTitle}>14. Refusal of Burial</Text>
        <Text style={styles.paragraph}>
          The company reserves the right to refuse burial if regulations,
          safety standards, or legal requirements are not met.
        </Text>

        {/* 15 */}
        <Text style={styles.sectionTitle}>15. No Refund Policy</Text>
        <Text style={styles.paragraph}>
          Payments are generally non-refundable. Refunds, if any, are
          granted solely at management discretion.
        </Text>

        {/* 16 */}
        <Text style={styles.sectionTitle}>16. Transfer Restrictions</Text>
        <Text style={styles.paragraph}>
          Burial rights may not be transferred, sold, or assigned to
          third parties without written approval.
        </Text>

        {/* 17 */}
        <Text style={styles.sectionTitle}>17. Maintenance</Text>
        <Text style={styles.paragraph}>
          Cemetery maintenance is conducted according to company
          standards. Natural wear and environmental effects are excluded
          from liability.
        </Text>

        {/* 18 */}
        <Text style={styles.sectionTitle}>18. Damage or Loss</Text>
        <Text style={styles.paragraph}>
          The company is not liable for damage caused by natural events,
          vandalism, or circumstances beyond reasonable control.
        </Text>

        {/* 19 */}
        <Text style={styles.sectionTitle}>19. Conduct</Text>
        <Text style={styles.paragraph}>
          Visitors must conduct themselves respectfully. Disruptive or
          unlawful behavior may result in removal from the premises.
        </Text>

        {/* 20 */}
        <Text style={styles.sectionTitle}>20. Suspension of Services</Text>
        <Text style={styles.paragraph}>
          Services may be suspended temporarily due to maintenance,
          emergencies, or force majeure events.
        </Text>

        {/* 21 */}
        <Text style={styles.sectionTitle}>21. Limitation of Liability</Text>
        <Text style={styles.paragraph}>
          The company shall not be liable for indirect, incidental, or
          consequential losses arising from use of its services.
        </Text>

        {/* 22 */}
        <Text style={styles.sectionTitle}>22. Amendments</Text>
        <Text style={styles.paragraph}>
          These terms may be updated periodically. Continued use of the
          services implies acceptance of revised terms.
        </Text>

        {/* 23 */}
        <Text style={styles.sectionTitle}>23. Governing Law</Text>
        <Text style={styles.paragraph}>
          These Terms and Conditions are governed by the laws of the
          Republic of Zimbabwe.
        </Text>

        {/* 24 */}
        <Text style={styles.sectionTitle}>24. Acceptance</Text>
        <Text style={styles.paragraph}>
          By proceeding with any purchase, payment, or redemption, you
          confirm that you have read, understood, and accepted these
          Terms and Conditions in full.
        </Text>

        <Text style={styles.footer}>
          For clarification or assistance, please contact our support
          team using the details provided in the application.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  container: { padding: 20 },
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
    color: "#2563EB",
    marginTop: 18,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    color: "#334155",
    marginBottom: 10,
  },
  footer: {
    marginTop: 30,
    fontSize: 13,
    color: "#475569",
    lineHeight: 20,
  },
});
