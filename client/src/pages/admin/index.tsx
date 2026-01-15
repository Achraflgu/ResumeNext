import { useLocation } from "wouter";
import AdminOverview from "@/pages/admin/overview";
import UserManagement from "@/pages/admin/users";
import PortfolioManager from "@/pages/admin/portfolios";
import TemplateManagement from "@/pages/admin/templates";
import AnalyticsPage from "@/pages/admin/analytics";
import SupportPage from "@/pages/admin/support";
import ActivityStreamPage from "@/pages/admin/activity";

export default function AdminPanel() {
    const [location] = useLocation();

    // Route to the appropriate admin page based on the current path
    const renderAdminPage = () => {
        if (location === "/admin/users") {
            return <UserManagement />;
        } else if (location === "/admin/portfolios") {
            return <PortfolioManager />;
        } else if (location === "/admin/templates") {
            return <TemplateManagement />;
        } else if (location === "/admin/analytics") {
            return <AnalyticsPage />;
        } else if (location === "/admin/support") {
            return <SupportPage />;
        } else if (location === "/admin/activity") {
            return <ActivityStreamPage />;
        } else {
            // Default to overview
            return <AdminOverview />;
        }
    };

    return <>{renderAdminPage()}</>;
}
