"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AlertTriangle, Map as MapIcon, MessageSquare, Activity, Camera, Menu, Siren, BarChart3, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "../components/Sidebar";
import EmergencyMode from "../components/EmergencyMode";
import CitizenApp from "../components/CitizenApp";
import { generateEmergencySitRep } from "../utils/generatePdf";

const MapComponent = dynamic(() => import("../components/Map"), { ssr: false });
const ChatComponent = dynamic(() => import("../components/Chat"), { ssr: false });
const AlertsComponent = dynamic(() => import("../components/Alerts"), { ssr: false });
const ReportComponent = dynamic(() => import("../components/Report"), { ssr: false });
const AnalyticsComponent = dynamic(() => import("../components/Analytics"), { ssr: false });

const NAV_TABS = [
  { id: "map", icon: MapIcon, label: "Live Map", shortLabel: "Map" },
  { id: "alerts", icon: AlertTriangle, label: "Live Alerts", shortLabel: "Alerts" },
  { id: "analytics", icon: BarChart3, label: "Analytics", shortLabel: "Stats" },
  { id: "report", icon: Camera, label: "Report", shortLabel: "Report" },
  { id: "chat", icon: MessageSquare, label: "AI Assistant", shortLabel: "AI" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("map");
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [showCitizenApp, setShowCitizenApp] = useState(false);
  
  // Sidebar & Map Shared State (closed by default on mobile/tablet so the map is unobstructed)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mapStats, setMapStats] = useState({ total: 0, highRisk: 0, mlInputs: 6 });

  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setIsSidebarOpen(true);
    }
  }, []);
  const [filters, setFilters] = useState({
    state: "ALL",
    isLiveMode: true,
    simMonth: String(new Date().getMonth() + 1),
    showCitizenReports: true,
    showConnectivity: true,
    showHeatmap: false,
    showEvacRoutes: false,
    showEmergencyAssets: true,
    assetSearch: "",
    assetType: "ALL",
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const [resetKey, setResetKey] = useState(0);
  const handleResetMap = () => setResetKey(prev => prev + 1);

  const handleChatAction = (actions: any) => {
    if (!actions) return;
    const actionList = Array.isArray(actions) ? actions : [actions];
    
    actionList.forEach(action => {
      if (action.type === "SET_TAB") {
        setActiveTab(action.payload);
      } else if (action.type === "SET_FILTER") {
        setFilters(prev => ({ ...prev, [action.key]: action.value }));
      } else if (action.type === "RESET_MAP") {
        handleResetMap();
      }
    });
  };

  return (
    <main className="h-[100dvh] w-full bg-slate-950 text-white flex flex-col font-sans overflow-hidden">
      {/* Top Navbar (compact on mobile, full tab bar on lg+) */}
      <header className="fixed top-0 inset-x-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/70 px-3 py-2.5 sm:px-5 sm:py-3 lg:px-6 flex items-center justify-between gap-2 shadow-2xl">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <div className="bg-red-500/20 p-1.5 sm:p-2 rounded-lg border border-red-500/30 shrink-0">
            <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
          </div>
          <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent whitespace-nowrap">
            Landslide AI <span className="text-red-400 text-[10px] sm:text-sm ml-1 font-extrabold">PRO</span>
          </h1>
        </div>
        
        {/* Desktop Navigation Tabs */}
        <nav aria-label="Primary navigation" className="hidden lg:flex gap-1.5 bg-slate-800/50 p-1 rounded-xl border border-slate-700/50 shrink-0">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id 
                  ? "bg-slate-700/80 text-white shadow-lg border border-slate-600/50" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {activeTab === "map" && (
            <button 
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              aria-label="Toggle Risk Screening panel"
              className="flex items-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors shadow-lg"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5 text-slate-200" />
              <span className="text-sm font-bold text-slate-200 hidden xl:inline">Risk Screening</span>
            </button>
          )}
          
          <button 
            onClick={generateEmergencySitRep} 
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 p-2 sm:px-3.5 sm:py-2 text-sm font-bold text-white shadow-xl shadow-blue-950/50 transition hover:bg-blue-500 border border-blue-500/50" 
            aria-label="Download SitRep PDF"
            title="Download SitRep PDF"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline whitespace-nowrap">SitRep</span>
          </button>

          <button 
            onClick={() => setIsEmergencyOpen(true)} 
            className="flex items-center gap-1.5 rounded-xl bg-red-600 px-2.5 py-2 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-white shadow-xl shadow-red-950/50 transition hover:bg-red-500 border border-red-500/50 whitespace-nowrap" 
            aria-label="Open Emergency Mode"
          >
            <Siren className="h-4 w-4 animate-pulse shrink-0" />
            <span className="hidden sm:inline">Emergency</span>
            <span className="sm:hidden">SOS</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 mt-[58px] sm:mt-[66px] mb-[66px] lg:mb-0 p-2 sm:p-3 lg:p-4 max-w-[1600px] w-full mx-auto relative min-h-0">
        <AnimatePresence mode="wait">
          {activeTab === "map" && (
            <motion.div
              key="map"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="absolute inset-2 sm:inset-3 lg:inset-4 rounded-2xl lg:rounded-3xl overflow-hidden border border-slate-800/80 shadow-2xl bg-slate-900/20"
            >
              <MapComponent 
                filters={filters} 
                onStatsUpdate={setMapStats}
                resetKey={resetKey}
                isCitizenAppOpen={showCitizenApp}
                onToggleCitizenApp={() => setShowCitizenApp(!showCitizenApp)}
              />
              <Sidebar 
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                stats={mapStats}
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetMap={handleResetMap}
              />
            </motion.div>
          )}
          
          {activeTab === "alerts" && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="absolute inset-2 sm:inset-3 lg:inset-4 overflow-y-auto pb-6 lg:pb-12 hide-scrollbar"
            >
              <AlertsComponent />
            </motion.div>
          )}

          {activeTab === "analytics" && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="absolute inset-2 sm:inset-3 lg:inset-4 overflow-y-auto pb-6 lg:pb-12 hide-scrollbar"
            >
              <AnalyticsComponent />
            </motion.div>
          )}

          {activeTab === "report" && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="absolute inset-2 sm:inset-3 lg:inset-4 overflow-y-auto pb-6 lg:pb-12 hide-scrollbar"
            >
              <ReportComponent />
            </motion.div>
          )}
          
          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="absolute inset-2 sm:inset-3 lg:inset-4 max-w-4xl mx-auto"
            >
              <ChatComponent onAction={handleChatAction} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile & Tablet Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/80 px-1 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-0.5 shadow-[0_-10px_30px_rgba(0,0,0,0.45)]"
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all ${
                isActive
                  ? "text-white bg-slate-800/90 border border-slate-700/70 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <tab.icon className={`w-5 h-5 ${isActive ? "text-blue-400" : ""}`} />
              <span className="text-[10px] font-semibold tracking-tight leading-tight truncate max-w-full">
                {tab.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {isEmergencyOpen && <EmergencyMode onClose={() => setIsEmergencyOpen(false)} />}

      {/* CITIZEN APP MOCKUP */}
      {showCitizenApp && <CitizenApp onClose={() => setShowCitizenApp(false)} />}
    </main>
  );
}
