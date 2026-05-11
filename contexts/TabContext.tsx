'use client';

import { createContext, useContext, useState } from 'react';

export type Tab = 'videos' | 'reels' | 'graficas';

interface TabContextValue {
  tab: Tab;
  setTab: (t: Tab) => void;
}

const TabContext = createContext<TabContextValue>({ tab: 'videos', setTab: () => {} });

export function TabProvider({ children }: { children: React.ReactNode }) {
  const [tab, setTab] = useState<Tab>('videos');
  return <TabContext.Provider value={{ tab, setTab }}>{children}</TabContext.Provider>;
}

export function useTab() {
  return useContext(TabContext);
}
