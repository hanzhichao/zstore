"use client";
import { useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { AppGrid } from "@/components/AppGrid";
import { AppDetailPanel } from "@/components/AppDetailPanel";
import { InstalledView } from "@/components/InstalledView";
import { ServicesView } from "@/components/ServicesView";
import { useAppLoader } from "@/hooks/useAppLoader";
import { useAppStore } from "@/lib/store";

export default function Home() {
  const { loadInitial, refresh } = useAppLoader();
  const { loading, error, space, brewView, selectedAppId } = useAppStore();

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  // Determine what to show in the main area
  const isBrewSpecialView = space === 'brew' && brewView !== 'store';
  const showDetailPanel = !!selectedAppId && !isBrewSpecialView;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onRefresh={(id) => { void refresh(id); }} loading={loading} />
        {error && (
          <div className="mx-6 mt-3 px-4 py-2 rounded-md bg-destructive/10 text-destructive text-sm border border-destructive/20">
            {error}
          </div>
        )}

        <div className="flex-1 flex overflow-hidden">
          {/* Main content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {brewView === 'installed' && space === 'brew' && <InstalledView initialTab="all" />}
            {brewView === 'outdated'  && space === 'brew' && <InstalledView initialTab="outdated" />}
            {brewView === 'services'  && space === 'brew' && <ServicesView />}
            {(!isBrewSpecialView) && <AppGrid />}
          </div>

          {/* Detail panel */}
          {showDetailPanel && <AppDetailPanel />}
        </div>
      </div>
    </div>
  );
}
