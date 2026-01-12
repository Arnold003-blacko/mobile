import { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import { PaymentContext } from "../navigation/RootNavigator";

/* =========================
   EXPORTED TYPES
========================= */

export type PurchaseType = "IMMEDIATE" | "FUTURE";
export type PaymentPlan = "FULL" | "INSTALLMENTS";

export type YearPlan = {
  id: number;
  name: string;
  months: number;
  currency: string;
  prices: {
    under60: number;
    over60: number;
  };
};

/* =========================
   HOOK
========================= */

export function usePaymentType(
  productId: string,
  navigation: any
) {
  const [purchaseType, setPurchaseType] =
    useState<PurchaseType | null>(null);

  const [paymentPlan, setPaymentPlan] =
    useState<PaymentPlan | null>(null);

  const [selectedPlanId, setSelectedPlanId] =
    useState<number | null>(null);

  const [plans, setPlans] = useState<YearPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* =========================
     LOAD PLANS
  ========================= */

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const res = await api.get(`/items/${productId}/plans`);

        const normalizedPlans: YearPlan[] = res.data.map(
          (p: any) => ({
            id: p.id,
            name: p.name,
            months: Number(p.months),
            currency: p.currency,
            prices: {
              under60: Number(p.prices?.under60 ?? 0),
              over60: Number(p.prices?.over60 ?? 0),
            },
          })
        );

        setPlans(normalizedPlans);
      } catch (err: any) {
        // ✅ SOFT HANDLING: product has no plans
        if (err?.response?.status === 404) {
          setPlans([]);
          return;
        }

        console.error("Failed to load plans", err);
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, [productId]);

  /* =========================
     NO-PLAN SAFETY
     (Cash-only products)
  ========================= */

  useEffect(() => {
    if (plans.length === 0) {
      setPaymentPlan("FULL");
      setSelectedPlanId(null);
    }
  }, [plans]);

  /* =========================
     RECOMMENDED PLAN
  ========================= */

  const recommendedPlanId = useMemo(() => {
    if (!purchaseType) return null;

    const plan = plans.find((p) =>
      purchaseType === "FUTURE"
        ? p.months >= 60 && p.months <= 120
        : p.months <= 24
    );

    return plan?.id ?? null;
  }, [purchaseType, plans]);

  /* =========================
     CONTINUE LOGIC
  ========================= */

  const canContinue =
    !!purchaseType &&
    !!paymentPlan &&
    (paymentPlan === "FULL" || !!selectedPlanId);

  const continueFlow = async (
    paymentContext: PaymentContext
  ) => {
    if (!canContinue) return;

    try {
      setSubmitting(true);

      const payload: {
        productId: string;
        purchaseType: PurchaseType;
        yearPlanId?: number;
      } = {
        productId,
        purchaseType,
      };

      if (
        paymentPlan === "INSTALLMENTS" &&
        selectedPlanId
      ) {
        payload.yearPlanId = selectedPlanId;
      }

      const res = await api.post(
        "/purchases/initiate",
        payload
      );

      const purchaseId =
        res?.data?.id ?? res?.data?.purchaseId;

      if (!purchaseId) {
        throw new Error(
          "Purchase ID was not returned from backend"
        );
      }

      // IMMEDIATE → deceased details
      if (purchaseType === "IMMEDIATE") {
        navigation.navigate("DeceasedDetails", {
          purchaseId,
          paymentContext,
        });
        return;
      }

      // FUTURE → next of kin
      if (purchaseType === "FUTURE") {
        navigation.navigate("NextOfKin", {
          purchaseId,
        });
        return;
      }
    } catch (err) {
      console.error("Continue flow failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     EXPOSE API
  ========================= */

  return {
    purchaseType,
    paymentPlan,
    selectedPlanId,
    plans,
    loading,
    submitting,

    setPurchaseType,
    setPaymentPlan,
    setSelectedPlanId,

    recommendedPlanId,
    canContinue,

    continueFlow,
  };
}
