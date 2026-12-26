"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

const MAX_COMPARE = 4;

type CompareContextValue = {
  slugs: string[];
  compareOpen: boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
  openCompare: () => void;
  closeCompare: () => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const toggle = useCallback((slug: string) => {
    setSlugs((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      if (current.length >= MAX_COMPARE) {
        toast.error("Chỉ so sánh tối đa 4 SKU.");
        return current;
      }
      return [...current, slug];
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setSlugs((current) => current.filter((item) => item !== slug));
  }, []);

  const clear = useCallback(() => setSlugs([]), []);

  const value = useMemo(
    () => ({
      slugs,
      compareOpen,
      toggle,
      remove,
      clear,
      has: (slug: string) => slugs.includes(slug),
      openCompare: () => {
        if (slugs.length < 2) {
          toast.error("Chọn ít nhất 2 SKU để so sánh.");
          return;
        }
        setCompareOpen(true);
      },
      closeCompare: () => setCompareOpen(false),
    }),
    [slugs, compareOpen, toggle, remove, clear],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within CompareProvider");
  }
  return context;
}
