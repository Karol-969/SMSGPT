import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { RefreshCw, Activity } from "lucide-react";

interface SystemStatusProps {
  status?: any[];
  loading: boolean;
}

export default function SystemStatus({ status, loading }: SystemStatusProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const refreshMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/test-connections", {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/system-status"] });
      toast({
        title: "Status refreshed",
        description: "System status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to refresh system status.",
        variant: "destructive",
      });
    },
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "text-green-500";
      case "error":
      case "offline":
        return "text-red-500";
      case "warning":
        return "text-yellow-500";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusIndicator = (status: string) => {
    switch (status) {
      case "online":
        return "status-online";
      case "error":
      case "offline":
        return "status-error";
      case "warning":
        return "status-warning";
      default:
        return "status-error";
    }
  };

  const getStatusText = (service: string, status: string) => {
    const statusTexts: Record<string, Record<string, string>> = {
      twilio_webhook: {
        online: "Receiving messages",
        error: "Connection failed",
        warning: "Slow response",
      },
      openai_api: {
        online: "Connected",
        error: "API unavailable",
        warning: "Rate limited",
      },
      sms_delivery: {
        online: "Operational",
        error: "Delivery failed",
        warning: "Slow delivery",
      },
      database: {
        online: "Operational",
        error: "Connection lost",
        warning: "High latency",
      },
    };

    return statusTexts[service]?.[status] || status;
  };

  const getServiceName = (service: string) => {
    const names: Record<string, string> = {
      twilio_webhook: "Twilio Webhook",
      openai_api: "OpenAI API",
      sms_delivery: "SMS Delivery",
      database: "Database",
    };
    return names[service] || service;
  };

  return (
    <Card data-testid="system-status-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          System Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {status?.map((item) => (
          <div
            key={item.service}
            className="flex items-center justify-between p-4 bg-muted rounded-lg"
            data-testid={`status-${item.service}`}
          >
            <div className="flex items-center space-x-3">
              <div className={`status-indicator ${getStatusIndicator(item.status)}`}>
                <div className="w-8"></div>
              </div>
              <div>
                <p className="font-medium" data-testid={`service-name-${item.service}`}>
                  {getServiceName(item.service)}
                </p>
                <p className="text-sm text-muted-foreground" data-testid={`service-description-${item.service}`}>
                  {getStatusText(item.service, item.status)}
                </p>
              </div>
            </div>
            <span 
              className={`text-sm font-medium ${getStatusColor(item.status)}`}
              data-testid={`service-status-${item.service}`}
            >
              {item.status === "online" ? "Healthy" : item.status === "warning" ? "Warning" : "Error"}
            </span>
          </div>
        ))}

        <div className="pt-4 border-t border-border">
          <Button 
            className="w-full" 
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            data-testid="refresh-status-button"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshMutation.isPending ? "animate-spin" : ""}`} />
            {refreshMutation.isPending ? "Refreshing..." : "Refresh Status"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
