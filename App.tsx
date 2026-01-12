// App.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation/RootNavigator";
import { PurchaseFlowProvider } from "./src/components/PurchaseFlowContext"; // ✅ ADD THIS

export default function App() {
  return (
    <PurchaseFlowProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </PurchaseFlowProvider>
  );
}
