// src/components/LegacySection.tsx
import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, ActivityIndicator, StyleSheet, Dimensions } from "react-native";
import LegacyInstallmentTile from "./LegacyInstallmentTile";

type SectionData = {
  section: string;
  under60: number;
  over60: number;
};

type YearPlan = {
  id: number;
  name: string;
  muhacha_under60: number;
  muhacha_over60: number;
  lawn_under60: number;
  lawn_over60: number;
  donhodzo_under60: number;
  donhodzo_over60: number;
  family_under60: number;
  family_over60: number;
};

const screenWidth = Dimensions.get("window").width;
const tileWidth = screenWidth * 0.8; // wider tiles for readability

export default function LegacySection() {
  const [plans, setPlans] = useState<YearPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await fetch("https://efb9d89c6d0d.ngrok-free/year-plans");
        const data: YearPlan[] = await res.json();
        setPlans(data);
      } catch (err) {
        console.error("Failed to fetch year plans:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 20 }} size="large" />;
  if (!plans.length)
    return <Text style={{ textAlign: "center", marginTop: 20 }}>No Year Plans Found</Text>;

  return (
    <View style={{ marginTop: 10 }}>
      <Text style={styles.header}>Legacy Installment Plans</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        contentContainerStyle={{ paddingHorizontal: 16 }}
      >
        {plans.map(plan => (
          <View key={plan.id} style={{ marginRight: 16, width: tileWidth }}>
            <LegacyInstallmentTile
              yearPlan={plan.name}
              data={[
                { section: "Muhacha", under60: Number(plan.muhacha_under60), over60: Number(plan.muhacha_over60) },
                { section: "Lawn", under60: Number(plan.lawn_under60), over60: Number(plan.lawn_over60) },
                { section: "Donhodzo", under60: Number(plan.donhodzo_under60), over60: Number(plan.donhodzo_over60) },
                { section: "Family", under60: Number(plan.family_under60), over60: Number(plan.family_over60) },
              ]}
              onAddToBasket={(planName) => console.log("Added to basket:", planName)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 20,
    fontWeight: "700",
    color: "#003f7f",
    marginLeft: 16,
    marginBottom: 12,
  },
});
