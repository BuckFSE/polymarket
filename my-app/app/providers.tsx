'use client';

import { WalletContextProvider } from '@/app/context/WalletContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return <WalletContextProvider>{children}</WalletContextProvider>;
}
