import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import ServiceCard from "./ServiceCard";
import api from "../api/api";

const screenWidth = Dimensions.get("window").width;
const cardWidth = 0.45 * screenWidth;

// ✅ consistent visual height
const CARD_MIN_HEIGHT = 360;

type Service = {
  id: string;
  title: string;
  priceText: string;
  description: string;
  imageUrl: string;
  available: boolean;
  orderNum: number;
};

export default function ServicesSection() {
  const navigation = useNavigation<any>();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingServiceId, setLoadingServiceId] =
    useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        console.log("🟡 FETCHING SERVICES");

        const res = await api.get(
          "/items/category/SERVICE"
        );

        const data: Service[] = res.data;
        data.sort((a, b) => a.orderNum - b.orderNum);

        console.log("🟢 SERVICES RECEIVED", data.length);

        setServices(data);
      } catch (err) {
        console.error("🔴 Failed to fetch services:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const handleHire = async (serviceId: string) => {
    console.log("🟡 HIRE CLICKED", serviceId);

    try {
      setLoadingServiceId(serviceId);

      const res = await api.post(
        `/purchases/service/${serviceId}`
      );

      const purchaseId = res?.data?.id;

      if (!purchaseId) {
        Alert.alert(
          "Debug",
          "No purchaseId returned from backend"
        );
        return;
      }

      navigation.navigate("Checkout", {
        purchaseId,
        paymentContext: "SERVICE",
      });
    } catch (err: any) {
      console.log(
        "🔴 SERVICE PURCHASE ERROR",
        err?.response?.status,
        err?.response?.data,
        err?.message
      );

      Alert.alert(
        "Unable to proceed",
        err?.response?.data?.message ||
          "Unable to start service hire. Please try again."
      );
    } finally {
      setLoadingServiceId(null);
    }
  };

  /* =========================
     SKELETON LOADER
  ========================= */
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>
          Equipment Hiring
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12 }}
        >
          {[1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.skeletonCard,
                {
                  width: cardWidth,
                  minHeight: CARD_MIN_HEIGHT,
                },
              ]}
            />
          ))}
        </ScrollView>
      </View>
    );
  }

  if (!services.length) {
    return (
      <Text
        style={{
          marginTop: 20,
          textAlign: "center",
        }}
      >
        No Services found
      </Text>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>
        Equipment Hiring
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12 }}
      >
        {services.map((item) => (
          <View
            key={item.id}
            style={[
              styles.cardWrapper,
              {
                width: cardWidth,
                minHeight: CARD_MIN_HEIGHT,
              },
            ]}
          >
            <ServiceCard
              title={item.title}
              price={item.priceText}
              description={item.description}
              imageUrl={item.imageUrl}
              available={item.available}
              loading={
                loadingServiceId === item.id
              }
              onPress={() =>
                handleHire(item.id)
              }
            />

            {loadingServiceId === item.id && (
              <ActivityIndicator
                size="small"
                color="#2563EB"
                style={{ marginTop: 10 }}
              />
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24 },

  header: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
    paddingHorizontal: 16,
    color: "#0F172A",
  },

  cardWrapper: {
    marginRight: 12,
  },

  skeletonCard: {
    marginRight: 12,
    borderRadius: 18,
    backgroundColor: "#E5E7EB",
    opacity: 0.6,
  },
});
