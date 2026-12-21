"use client";

import { createContext, useContext, useState } from "react";
import type { ServiceId } from "@/lib/quote-message";

type Selection = { service: ServiceId | ""; seq: number };

const ServiceContext = createContext<{
  selection: Selection;
  pick: (id: ServiceId) => void;
} | null>(null);

export function ServiceSelectionProvider({ children }: { children: React.ReactNode }) {
  const [selection, setSelection] = useState<Selection>({ service: "", seq: 0 });
  const pick = (id: ServiceId) =>
    setSelection((prev) => ({ service: id, seq: prev.seq + 1 }));

  return (
    <ServiceContext.Provider value={{ selection, pick }}>{children}</ServiceContext.Provider>
  );
}

export function useServiceSelection() {
  const ctx = useContext(ServiceContext);
  if (!ctx) throw new Error("useServiceSelection must be used inside ServiceSelectionProvider");
  return ctx;
}
