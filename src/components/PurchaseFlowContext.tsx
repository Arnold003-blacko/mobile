import React, {
  createContext,
  useContext,
  useState,
} from "react";
import {
  DeceasedDetailsPayload,
  PaymentContext,
} from "../navigation/RootNavigator";

/* =========================
   TYPES
========================= */

type PurchaseFlowState = {
  purchaseId?: string;
  paymentContext?: PaymentContext;
  deceasedDetails?: DeceasedDetailsPayload;
};

type PurchaseFlowContextType = {
  state: PurchaseFlowState;

  setPurchaseId: (id: string) => void;
  setPaymentContext: (ctx: PaymentContext) => void;
  setDeceasedDetails: (data: DeceasedDetailsPayload) => void;

  /** ✅ NEW: clear only deceased draft */
  clearDeceasedDetails: () => void;

  /** optional: full reset (logout, abandon flow) */
  clearFlow: () => void;
};

/* =========================
   CONTEXT
========================= */

const PurchaseFlowContext =
  createContext<PurchaseFlowContextType | null>(null);

/* =========================
   PROVIDER
========================= */

export function PurchaseFlowProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] =
    useState<PurchaseFlowState>({});

  const setPurchaseId = (purchaseId: string) =>
    setState((s) => ({ ...s, purchaseId }));

  const setPaymentContext = (
    paymentContext: PaymentContext
  ) =>
    setState((s) => ({ ...s, paymentContext }));

  const setDeceasedDetails = (
    deceasedDetails: DeceasedDetailsPayload
  ) =>
    setState((s) => ({ ...s, deceasedDetails }));

  /** ✅ CLEAR ONLY DRAFT (THIS FIXES YOUR BUG) */
  const clearDeceasedDetails = () =>
    setState((s) => ({
      ...s,
      deceasedDetails: undefined,
    }));

  /** optional hard reset */
  const clearFlow = () => setState({});

  return (
    <PurchaseFlowContext.Provider
      value={{
        state,
        setPurchaseId,
        setPaymentContext,
        setDeceasedDetails,
        clearDeceasedDetails,
        clearFlow,
      }}
    >
      {children}
    </PurchaseFlowContext.Provider>
  );
}

/* =========================
   HOOK
========================= */

export function usePurchaseFlow() {
  const ctx = useContext(PurchaseFlowContext);
  if (!ctx) {
    throw new Error(
      "usePurchaseFlow must be used inside PurchaseFlowProvider"
    );
  }
  return ctx;
}
