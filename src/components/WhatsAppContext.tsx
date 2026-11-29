'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

interface WhatsAppDetailsValue {
  details: string | null;
  setDetails: (details: string | null) => void;
}

const WhatsAppDetailsContext = createContext<WhatsAppDetailsValue | null>(null);

export function WhatsAppProvider({ children }: { children: ReactNode }) {
  const [details, setDetails] = useState<string | null>(null);
  return (
    <WhatsAppDetailsContext.Provider value={{ details, setDetails }}>
      {children}
    </WhatsAppDetailsContext.Provider>
  );
}

// Rendered by pages (e.g. course detail) to inject context into the floating
// WhatsApp button. Clears on unmount.
export function WhatsAppDetails({ text }: { text: string }) {
  const ctx = useContext(WhatsAppDetailsContext);
  useEffect(() => {
    ctx?.setDetails(text);
    return () => ctx?.setDetails(null);
  }, [ctx, text]);
  return null;
}

export function useWhatsAppDetails() {
  return useContext(WhatsAppDetailsContext)?.details ?? null;
}
