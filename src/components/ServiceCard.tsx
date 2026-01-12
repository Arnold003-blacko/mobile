import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';

type Props = {
  title: string;
  price: string;
  description: string;
  imageUrl: string;
  available: boolean;
  loading?: boolean; // ✅ added
  onPress?: () => void;
};

const IMAGE_HEIGHT = 160;
const FALLBACK_IMAGE =
  'https://via.placeholder.com/400x300?text=No+Image';

// Enable smooth animation on Android
if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function ServiceCard({
  title,
  price,
  description,
  imageUrl,
  available,
  loading = false,
  onPress,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut,
    );
    setExpanded(!expanded);
  };

  const isDisabled = !available || loading;

  return (
    <View style={[styles.card, isDisabled && styles.cardDisabled]}>
      {/* IMAGE */}
      <Image
        source={{ uri: imageUrl || FALLBACK_IMAGE }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* CONTENT */}
      <View style={styles.content}>
        {/* TOP */}
        <View>
          <Text style={styles.title}>{title}</Text>

          {!!price && <Text style={styles.price}>{price}</Text>}

          <Text
            style={styles.description}
            numberOfLines={expanded ? undefined : 3}
            onTextLayout={(e) => {
              if (!canExpand && e.nativeEvent.lines.length > 3) {
                setCanExpand(true); // ✅ lock once
              }
            }}
          >
            {description}
          </Text>

          {canExpand && (
            <TouchableOpacity onPress={toggleExpand} activeOpacity={0.7}>
              <Text style={styles.readMore}>
                {expanded ? 'Show less' : 'Read more'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* CTA (PINNED) */}
        {available ? (
          <TouchableOpacity
            style={[
              styles.hireBtn,
              loading && styles.hireBtnDisabled,
            ]}
            onPress={!loading ? onPress : undefined}
            activeOpacity={loading ? 1 : 0.85}
          >
            <Text style={styles.hireText}>
              {loading ? 'Processing...' : 'Hire Service'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Unavailable</Text>
          </View>
        )}
      </View>
    </View>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5F0FF',
    marginBottom: 18,
    overflow: 'hidden',
    minHeight: 360,

    shadowColor: '#2563EB',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },

  cardDisabled: {
    opacity: 0.55,
  },

  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    backgroundColor: '#E5E7EB',
  },

  content: {
    padding: 16,
    flexGrow: 1,
    justifyContent: 'space-between',
  },

  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },

  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
    marginBottom: 10,
  },

  description: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },

  readMore: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },

  hireBtn: {
    marginTop: 16,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },

  hireBtnDisabled: {
    backgroundColor: '#94A3B8',
  },

  hireText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  badge: {
    marginTop: 16,
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
});
