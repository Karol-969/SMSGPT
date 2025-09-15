import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatusCards from "@/components/dashboard/status-cards";
import RecentMessages from "@/components/dashboard/recent-messages";
import SystemStatus from "@/components/dashboard/system-status";
import ActivityLog from "@/components/dashboard/activity-log";
import ConfigurationPanel from "@/components/dashboard/configuration-panel";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/messages"],
  });

  const { data: systemStatus, isLoading: statusLoading } = useQuery({
    queryKey: ["/api/system-status"],
  });

  return (
    <>
      <Header 
        title="Dashboard" 
        description="Monitor your SMS-ChatGPT bridge service"
        showTestSMS={true}
      />
      
      <div className="p-6 space-y-6" data-testid="dashboard-content">
        <StatusCards stats={stats as any} loading={statsLoading} />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentMessages messages={messages as any} loading={messagesLoading} />
          <SystemStatus status={systemStatus as any} loading={statusLoading} />
        </div>

        <ConfigurationPanel />
        
        <ActivityLog messages={messages as any} loading={messagesLoading} />
      </div>
    </>
  );
}
