import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  RefreshControl,
  Text,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";

import AppHeader from "../components/AppHeader";
import FillerBanner from "../components/FillerBanner";
import SerenitySection from "../components/SerenitySection";
import ServicesPortfolioSection from "../components/ServicesPortfolioSection";
import ProductsLookoutSection from "../components/ProductsLookoutSection";
import FooterMenu from "../components/FooterMenu";
import { useFriendlyError } from "../hooks/useFriendlyError";
import { clearApiCache } from "../api/api";

/* =========================
   TYPES
========================= */
type TabName =
  | "My Profile"
  | "My Plans"
  | "Payment History"
  | "About";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "MainMenu"
>;

export default function MainMenuScreen({ navigation }: Props) {
  const [selectedTab, setSelectedTab] =
    useState<TabName>("My Profile");

  // ✅ Pull-to-refresh state
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // ✅ UNIFIED FRIENDLY ERROR
  const { error, showError } = useFriendlyError();

  const handleLiveSupport = () => {
    console.log("Live Support pressed");
  };

  const handleTabPress = (tab: TabName) => {
    setSelectedTab(tab);

    switch (tab) {
      case "My Plans":
        navigation.navigate("Plans");
        break;
    }
  };

  // ✅ Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);

    try {
      // ⚡ Clear cache to force fresh data
      clearApiCache();
      // Re-mount sections to force refresh
      setRefreshKey((k) => k + 1);
    } catch {
      showError(
        "Unable to refresh content right now. Please try again."
      );
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2563EB"
          />
        }
      >
        <AppHeader onLiveSupportPress={handleLiveSupport} />

        {/* 🔴 FRIENDLY INLINE ERROR */}
        {error && (
          <Text style={styles.inlineError}>{error}</Text>
        )}

        <FillerBanner key={`banner-${refreshKey}`} />

        {/* ✅ NO memberId REQUIRED */}
        <SerenitySection key={`serenity-${refreshKey}`} />

        <ServicesPortfolioSection
          key={`services-${refreshKey}`}
        />
        <ProductsLookoutSection
          key={`products-${refreshKey}`}
        />
      </ScrollView>

      <FooterMenu
        selected={selectedTab}
        onTabPress={handleTabPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFC",
  },
  scrollContent: {
    paddingBottom: 140,
  },
  inlineError: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
    padding: 14,
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    fontWeight: "600",
  },
});
