import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
  ScrollView,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

// Enable animation on Android
if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

/* =========================
   FAQ DATA
========================= */

const FAQ_SECTIONS = [
  {
    title: "Buying a Grave",
    items: [
      {
        q: "How do I buy a grave?",
        a: "Browse available grave sections in the app, select a section, choose your preferred payment option, and complete payment. Once fully paid, the grave will be ready for redemption.",
      },
      {
        q: "Can I buy a grave for someone else?",
        a: "Yes. You can purchase a grave and redeem it later by entering the deceased details during the redemption process.",
      },
    ],
  },
  {
    title: "Payment Plans",
    items: [
      {
        q: "How does the payment plan work?",
        a: "You can pay for a grave in monthly installments. Each payment reduces your balance until the full amount is paid.",
      },
      {
        q: "Is there a minimum installment amount?",
        a: "Yes. The minimum installment is calculated based on the total amount divided by the plan duration.",
      },
    ],
  },
  {
    title: "Payments (PayNow & EcoCash)",
    items: [
      {
        q: "What payment methods are supported?",
        a: "We support PayNow web payments and EcoCash USSD push payments.",
      },
      {
        q: "How does EcoCash push work?",
        a: "After selecting EcoCash, a payment prompt is sent to your phone. Confirm the payment on your phone to complete the transaction.",
      },
      {
        q: "What if my payment fails or expires?",
        a: "No money is deducted. You can retry the payment using the same Purchase ID.",
      },
    ],
  },
  {
    title: "Redeeming a Grave",
    items: [
      {
        q: "When can I redeem a grave?",
        a: "A grave can only be redeemed once the full amount has been paid.",
      },
      {
        q: "How do I redeem a grave?",
        a: "Tap the 'Redeem a Grave' button, enter your Purchase ID, and follow the steps to enter the deceased details.",
      },
    ],
  },
  {
    title: "Support",
    items: [
      {
        q: "Where can I find my Purchase ID?",
        a: "Your Purchase ID appears on every payment receipt under My Payments.",
      },
      {
        q: "Who can I contact for help?",
        a: "You can reach our support team using the contact details below.",
      },
    ],
  },
];

/* =========================
   COMPONENT
========================= */

export default function SupportScreen() {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const toggle = (key: string) => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut
    );
    setOpenIndex(openIndex === key ? null : key);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Help & Support</Text>
      <Text style={styles.subtitle}>
        Find quick answers to common questions
      </Text>

      {FAQ_SECTIONS.map((section, sectionIndex) => (
        <View key={sectionIndex} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>

          {section.items.map((item, itemIndex) => {
            const key = `${sectionIndex}-${itemIndex}`;
            const open = openIndex === key;

            return (
              <View key={key} style={styles.card}>
                <TouchableOpacity
                  onPress={() => toggle(key)}
                  style={styles.cardHeader}
                  activeOpacity={0.8}
                >
                  <Text style={styles.question}>{item.q}</Text>
                  <MaterialIcons
                    name={
                      open ? "keyboard-arrow-up" : "keyboard-arrow-down"
                    }
                    size={24}
                    color="#2563EB"
                  />
                </TouchableOpacity>

                {open && (
                  <Text style={styles.answer}>{item.a}</Text>
                )}
              </View>
            );
          })}
        </View>
      ))}

      {/* SUPPORT CONTACT */}
      <View style={styles.supportBox}>
        <Text style={styles.supportTitle}>Need more help?</Text>
        <Text style={styles.supportText}>
          Contact our support team:
        </Text>
        <Text style={styles.supportDetail}>
          📞 Phone: +263 773783953
        </Text>
        <Text style={styles.supportDetail}>
          📧 Email: sales@etosha.co.zw
        </Text>
        <Text style={styles.supportDetail}>
          🕒 Hours: 8:00 am - 17:00 pm
        </Text>
      </View>
    </ScrollView>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 20,
  },

  section: {
    marginBottom: 22,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2563EB",
    marginBottom: 10,
  },

  card: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  question: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    flex: 1,
    paddingRight: 10,
  },

  answer: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 20,
    color: "#475569",
  },

  supportBox: {
    marginTop: 30,
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    padding: 20,
  },

  supportTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2563EB",
    marginBottom: 6,
  },

  supportText: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 10,
  },

  supportDetail: {
    fontSize: 13,
    color: "#1E293B",
    marginBottom: 4,
  },
});
