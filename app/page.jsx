import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
import Overlays from "@/components/Overlays";
import OverviewView from "@/components/views/OverviewView";
import OrdersView from "@/components/views/OrdersView";
import InventoryView from "@/components/views/InventoryView";
import LeadsView from "@/components/views/LeadsView";
import ContactsView from "@/components/views/ContactsView";
import AnalyticsView from "@/components/views/AnalyticsView";
import DashboardController from "@/components/DashboardController";

export default function Page() {
  return (
    <div className="app">
      <Topbar />
      <Sidebar />
      <main id="main">
        <OverviewView />
        <OrdersView />
        <InventoryView />
        <LeadsView />
        <ContactsView />
        <AnalyticsView />
      </main>
      <Overlays />
      <DashboardController />
    </div>
  );
}
