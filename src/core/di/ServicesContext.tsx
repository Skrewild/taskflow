import { createContext, useContext, type ReactNode } from 'react';
import type { CoreServices } from './services';

const ServicesContext = createContext<CoreServices | null>(null);

export function ServicesProvider({ services, children }: { services: CoreServices; children: ReactNode }) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): CoreServices {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('useServices must be used inside <ServicesProvider>');
  return ctx;
}
