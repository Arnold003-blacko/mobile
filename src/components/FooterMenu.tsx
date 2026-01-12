import React, { useRef, useState } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Constants from "expo-constants";
import Toast from "react-native-toast-message";
import { RootStackParamList } from "../navigation/RootNavigator";

/* =========================
   TYPES
========================= */

type MaterialIconName =
  React.ComponentProps<typeof MaterialIcons>["name"];

type TabName =
  | "My Profile"
  | "My Plans"
  | "Payment History"
  | "About";

type Props = {
  selected: TabName;
  onTabPress: (tabName: TabName) => void;
};

export default function FooterMenu({ selected, onTabPress }: Props) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const progress = useRef(new Animated.Value(0)).current;
  const [open, setOpen] = useState(false);

  const appVersion =
    Constants.expoConfig?.version ?? "1.0.0";

  const toggle = () => {
    Animated.timing(progress, {
      toValue: open ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setOpen(!open);
  };

  const close = () => {
    Animated.timing(progress, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
    setOpen(false);
  };

  /* =========================
     MENU ITEM
  ========================= */

  const MenuItem = ({
    icon,
    label,
    index,
    onPress,
  }: {
    icon: MaterialIconName;
    label: string;
    index: number;
    onPress: () => void;
  }) => {
    const translateY = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -(index + 1) * 56],
    });

    return (
      <Animated.View
        style={[
          styles.menuItemWrapper,
          {
            transform: [{ translateY }],
            opacity: progress,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => {
            close();
            onPress();
          }}
        >
          <MaterialIcons
            name={icon}
            size={22}
            color="#fff"
          />
          <Text style={styles.menuLabel}>
            {label}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <>
      {open && (
        <Pressable style={styles.backdrop} onPress={close} />
      )}

      <View style={styles.container}>
        {[
          { name: "My Profile", icon: "person" },
          { name: "My Plans", icon: "event-note" },
          { name: "Payment History", icon: "receipt-long" },
          { name: "About", icon: "info" },
        ].map((tab) => {
          if (tab.name === "About") {
            return (
              <View key="About" style={styles.aboutWrapper}>
                {/* MENU */}
                <MenuItem
                  icon="info-outline"
                  label={`Version ${appVersion}`}
                  index={0}
                  onPress={() =>
                    Toast.show({
                      type: "info",
                      text1: "App Version",
                      text2: `v${appVersion}`,
                      position: "bottom",
                      visibilityTime: 1800,
                    })
                  }
                />
                <MenuItem
                  icon="lock"
                  label="Privacy Policy"
                  index={1}
                  onPress={() =>
                    navigation.navigate("PrivacyPolicy")
                  }
                />
                <MenuItem
                  icon="description"
                  label="Terms & Conditions"
                  index={2}
                  onPress={() =>
                    navigation.navigate("Terms")
                  }
                />
                <MenuItem
                  icon="support-agent"
                  label="Help & FAQs"
                  index={3}
                  onPress={() =>
                    navigation.navigate("Support")
                  }
                />

                {/* ABOUT BUTTON */}
                <TouchableOpacity
                  style={styles.tab}
                  onPress={toggle}
                >
                  <MaterialIcons
                    name="info"
                    size={24}
                    color={
                      open ? "#003f7f" : "#888"
                    }
                  />
                  <Text
                    style={[
                      styles.label,
                      {
                        color: open
                          ? "#003f7f"
                          : "#888",
                      },
                    ]}
                  >
                    About
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }

          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tab}
              onPress={() => {
                close();
                if (tab.name === "My Profile")
                  navigation.navigate("Profile");
                else if (
                  tab.name === "Payment History"
                )
                  navigation.navigate("MyPayments");
                else
                  onTabPress(tab.name as TabName);
              }}
            >
              <MaterialIcons
                name={tab.icon as MaterialIconName}
                size={24}
                color="#888"
              />
              <Text style={styles.label}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  container: {
    flexDirection: "row",
    height: 60,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    backgroundColor: "#fff",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 12,
    marginTop: 2,
    color: "#888",
  },
  aboutWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  menuItemWrapper: {
    position: "absolute",
    bottom: 60,
    right: 0,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#003f7f",
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 24,
    marginBottom: 8,
    elevation: 5,
  },
  menuLabel: {
    color: "#fff",
    fontSize: 13,
  },
});
