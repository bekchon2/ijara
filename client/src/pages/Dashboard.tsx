import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  Home, 
  Users, 
  CreditCard, 
  Bell, 
  BarChart3,
  Menu,
  X
} from "lucide-react";

// Dashboard components
import Overview from "./dashboard/Overview";
import Properties from "./dashboard/Properties";
import Tenants from "./dashboard/Tenants";
import Payments from "./dashboard/Payments";
import Notifications from "./dashboard/Notifications";

type Tab = 'overview' | 'properties' | 'tenants' | 'payments' | 'notifications';

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const tabs = [
    { id: 'overview' as Tab, name: t('overview'), icon: BarChart3 },
    { id: 'properties' as Tab, name: t('properties'), icon: Home },
    { id: 'tenants' as Tab, name: t('tenants'), icon: Users },
    { id: 'payments' as Tab, name: t('payments'), icon: CreditCard },
    { id: 'notifications' as Tab, name: t('notifications'), icon: Bell },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview />;
      case 'properties':
        return <Properties />;
      case 'tenants':
        return <Tenants />;
      case 'payments':
        return <Payments />;
      case 'notifications':
        return <Notifications />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex">
        {/* Sidebar for desktop */}
        {!isMobile && (
          <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:pt-16">
            <div className="flex-1 flex flex-col min-h-0 bg-background shadow-lg">
              <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
                <nav className="mt-5 flex-1 px-2 space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <Button
                        key={tab.id}
                        variant={activeTab === tab.id ? "secondary" : "ghost"}
                        className={`w-full justify-start ${
                          activeTab === tab.id 
                            ? 'bg-primary/10 text-primary hover:bg-primary/20' 
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {tab.name}
                      </Button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* Mobile sidebar overlay */}
        {isMobile && (
          <AnimatePresence>
            {sidebarOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black bg-opacity-50 z-40"
                  onClick={() => setSidebarOpen(false)}
                />
                <motion.div
                  initial={{ x: -256 }}
                  animate={{ x: 0 }}
                  exit={{ x: -256 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="fixed inset-y-0 left-0 w-64 bg-background shadow-lg z-50"
                >
                  <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-lg font-semibold">{t('dashboard')}</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  <nav className="mt-5 flex-1 px-2 space-y-1">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <Button
                          key={tab.id}
                          variant={activeTab === tab.id ? "secondary" : "ghost"}
                          className={`w-full justify-start ${
                            activeTab === tab.id 
                              ? 'bg-primary/10 text-primary hover:bg-primary/20' 
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                          onClick={() => {
                            setActiveTab(tab.id);
                            setSidebarOpen(false);
                          }}
                        >
                          <Icon className="mr-3 h-5 w-5" />
                          {tab.name}
                        </Button>
                      );
                    })}
                  </nav>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        )}

        {/* Main Content */}
        <div className={`flex-1 ${!isMobile ? 'lg:pl-64' : ''} pt-16`}>
          {/* Mobile header */}
          {isMobile && (
            <div className="sticky top-16 bg-background border-b z-30 px-4 py-3">
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <h1 className="text-lg font-semibold">
                  {tabs.find(tab => tab.id === activeTab)?.name}
                </h1>
                <div className="w-10" /> {/* Spacer for centering */}
              </div>
            </div>
          )}

          <main className="flex-1">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderTabContent()}
                </motion.div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      {isMobile && (
        <div className="fixed bottom-0 inset-x-0 bg-background border-t z-30">
          <div className="flex justify-around py-2">
            {tabs.slice(0, 4).map((tab) => {
              const Icon = tab.icon;
              return (
                <Button
                  key={tab.id}
                  variant="ghost"
                  className={`flex flex-col items-center py-2 px-4 h-auto ${
                    activeTab === tab.id ? 'text-primary' : 'text-muted-foreground'
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon className="w-5 h-5 mb-1" />
                  <span className="text-xs">{tab.name}</span>
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
