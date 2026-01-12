import { useRef, useState } from "react";

export function useFriendlyError(timeout = 5000) {
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const showError = (message: string) => {
    setError(message);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setError(null);
    }, timeout);
  };

  const clearError = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setError(null);
  };

  return {
    error,
    showError,
    clearError,
  };
}
