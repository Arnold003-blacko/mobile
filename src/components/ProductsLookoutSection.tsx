import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';

type Tile = {
  id: number;
  heading: string;
  description: string;
  imageUrl: string;
};

/* ============================
   SKELETON CARD
============================ */

function SkeletonCard() {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.7],
  });

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.skeletonImage, { opacity }]} />
      <View style={{ padding: 16 }}>
        <Animated.View style={[styles.skeletonLine, { width: '60%', opacity }]} />
        <Animated.View style={[styles.skeletonLine, { opacity }]} />
        <Animated.View style={[styles.skeletonLine, { width: '80%', opacity }]} />
      </View>
    </View>
  );
}

/* ============================
   TILE CARD
============================ */

function TileCard({ tile }: { tile: Tile }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(16)).current;

  const [expanded, setExpanded] = useState(false);
  const [measuredHeight, setMeasuredHeight] = useState(0);

  const expandAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.timing(expandAnim, {
      toValue: expanded ? 1 : 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [expanded]);

  const animatedHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, measuredHeight],
  });

  const animatedOpacity = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const animatedTranslate = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-4, 0],
  });

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fade,
          transform: [{ translateY: slide }],
        },
      ]}
    >
      <Image source={{ uri: tile.imageUrl }} style={styles.image} />

      <View style={styles.content}>
        <Text style={styles.heading}>{tile.heading}</Text>

        {!expanded && (
          <Text style={styles.desc} numberOfLines={3}>
            {tile.description}
          </Text>
        )}

        <Animated.View
          style={[
            styles.animatedWrapper,
            {
              height: animatedHeight,
              opacity: animatedOpacity,
              transform: [{ translateY: animatedTranslate }],
            },
          ]}
        >
          <View style={styles.expandedPanel}>
            <View style={styles.panelAccent} />
            <Text style={styles.expandedText}>{tile.description}</Text>
          </View>
        </Animated.View>

        {measuredHeight === 0 && (
          <View
            style={styles.hiddenMeasure}
            onLayout={e => setMeasuredHeight(e.nativeEvent.layout.height)}
          >
            <View style={styles.expandedPanel}>
              <View style={styles.panelAccent} />
              <Text style={styles.expandedText}>{tile.description}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => setExpanded(prev => !prev)}
          style={styles.readMoreButton}
        >
          <Text style={styles.readMoreText}>
            {expanded ? 'Show less' : 'Read more'}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

/* ============================
   MAIN SECTION
============================ */

export default function ProductsLookoutSection() {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://etosha-backend.up.railway.app/upcoming')
      .then(res => res.json())
      .then(data => {
        // ✅ CRITICAL FIX: normalize backend response
        const normalized =
          Array.isArray(data)
            ? data
            : data?.upcoming ?? data?.data ?? [];

        setTiles(normalized);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.sectionHeader}>Our Services</Text>
        <View style={styles.headerUnderline} />
      </View>

      {loading ? (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      ) : (
        tiles.map(tile => (
          <TileCard key={tile.id} tile={tile} />
        ))
      )}
    </View>
  );
}

/* ============================
   STYLES
============================ */

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
    paddingBottom: 26,
  },

  headerWrap: {
    marginTop: 22,
    marginBottom: 18,
  },

  sectionHeader: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0b2545',
  },

  headerUnderline: {
    marginTop: 6,
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0057a5',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },

  image: {
    width: '100%',
    height: 190,
    backgroundColor: '#eee',
  },

  content: {
    padding: 16,
  },

  heading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0b2545',
    marginBottom: 8,
  },

  desc: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555',
    marginBottom: 10,
  },

  animatedWrapper: {
    overflow: 'hidden',
    marginBottom: 12,
  },

  expandedPanel: {
    flexDirection: 'row',
    backgroundColor: '#f6f9fd',
    borderRadius: 14,
    padding: 14,
  },

  panelAccent: {
    width: 4,
    borderRadius: 4,
    backgroundColor: '#0057a5',
    marginRight: 10,
  },

  expandedText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: '#1f2933',
  },

  readMoreButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#e8f1fb',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },

  readMoreText: {
    color: '#0057a5',
    fontWeight: '700',
    fontSize: 13,
  },

  hiddenMeasure: {
    position: 'absolute',
    opacity: 0,
    zIndex: -1,
  },

  skeletonImage: {
    height: 190,
    backgroundColor: '#e6e6e6',
  },

  skeletonLine: {
    height: 12,
    backgroundColor: '#e6e6e6',
    borderRadius: 6,
    marginBottom: 10,
  },
});
