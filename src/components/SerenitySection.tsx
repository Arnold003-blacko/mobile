import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from "react-native";
import SerenityCard from "./SerenityCard";
import api from "../api/api"; // 🔑 USE SHARED AXIOS CLIENT

const screenWidth = Dimensions.get("window").width;
const cardWidth = screenWidth * 0.78;
const cardHeight = 300;

type Product = {
  id: string;
  title: string;
  priceText: string;
  description: string;
  imageUrl: string;
  orderNum: number;
};

export default function SerenitySection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchProducts = async () => {
      try {
        const res = await api.get(
          "/items/category/SERENITY_GROUND"
        );

        const data = res.data;

        if (Array.isArray(data) && mounted) {
          setProducts(
            data.sort((a, b) => a.orderNum - b.orderNum)
          );
        }
      } catch (err) {
        console.error("Serenity fetch failed:", err);
        if (mounted) setProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      mounted = false;
    };
  }, []);

  /* ───────── LOADING PLACEHOLDER ───────── */
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.header}>Serenity Grounds</Text>
          <Text style={styles.subHeader}>
            Loading peaceful spaces…
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {[1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.skeletonCard,
                { width: cardWidth, height: cardHeight },
              ]}
            />
          ))}
        </ScrollView>
      </View>
    );
  }

  /* ───────── EMPTY STATE ───────── */
  if (!products.length) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.emptyText}>
          Serenity spaces will appear here when available
        </Text>
      </View>
    );
  }

  /* ───────── NORMAL RENDER ───────── */
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Serenity Grounds</Text>
        <Text style={styles.subHeader}>
          A peaceful place, chosen gently
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        snapToInterval={cardWidth + 18}
        decelerationRate="fast"
      >
        {products.map((item) => (
          <View
            key={item.id}
            style={[
              styles.cardWrapper,
              { width: cardWidth, height: cardHeight },
            ]}
          >
            <SerenityCard
              productId={item.id}
              name={item.title}
              price={item.priceText}
              description={item.description}
              imageUrl={item.imageUrl}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/* ───────── STYLES ───────── */
const styles = StyleSheet.create({
  container: { marginTop: 10 },

  headerRow: {
    paddingHorizontal: 22,
    marginBottom: 18,
  },

  header: {
    fontSize: 18,
    fontWeight: "500",
    color: "#1F2937",
  },

  subHeader: {
    marginTop: 6,
    fontSize: 13,
    color: "rgba(31,41,55,0.55)",
  },

  scrollContent: {
    paddingHorizontal: 22,
  },

  cardWrapper: {
    marginRight: 18,
  },

  stateContainer: {
    marginTop: 32,
    alignItems: "center",
  },

  emptyText: {
    fontSize: 13,
    color: "rgba(0,0,0,0.45)",
    textAlign: "center",
  },

  skeletonCard: {
    marginRight: 18,
    borderRadius: 24,
    backgroundColor: "#E5E7EB",
  },
});
