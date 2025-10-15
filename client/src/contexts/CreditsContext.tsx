import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface CreditsContextType {
  credits: number;
  loading: boolean;
  addCredits: (amount: number) => Promise<void>;
  deductCredits: (amount: number) => Promise<boolean>;
}

const CreditsContext = createContext<CreditsContextType | undefined>(undefined);

export const CreditsProvider = ({ children }: { children: ReactNode }) => {
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(
    () => {
      const fetchUserCredits = async () => {
        try {
          const token = localStorage.getItem("token");
          if (!token) {
            setLoading(false);
            return;
          }

          const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (!res.ok) throw new Error("Failed to fetch user data");

          const data = await res.json();
          setCredits(data.user.credits || 0);
        } catch (err) {
          console.error("Error fetching credits:", err);
          setCredits(0);
        } finally {
          setLoading(false);
        }
      };

      fetchUserCredits();
    },
    [BACKEND_URL]
  );

  const addCredits = async (amount: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Not authenticated");

      const res = await fetch(`${BACKEND_URL}/api/credits/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });

      if (!res.ok) throw new Error("Failed to add credits");

      const data = await res.json();
      setCredits(data.credits);
    } catch (err) {
      console.error(err);
    }
  };

  const deductCredits = async (amount: number): Promise<boolean> => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Not authenticated");

      const res = await fetch(`${BACKEND_URL}/api/credits/deduct`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });

      if (!res.ok) return false;

      const data = await res.json();
      setCredits(data.credits);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return <CreditsContext.Provider value={{ credits, loading, addCredits, deductCredits }}>{children}</CreditsContext.Provider>;
};

export const useCredits = () => {
  const context = useContext(CreditsContext);
  if (context === undefined) {
    throw new Error("useCredits must be used within a CreditsProvider");
  }
  return context;
};
