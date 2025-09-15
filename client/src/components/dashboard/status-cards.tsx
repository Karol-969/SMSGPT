import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, MessageCircle, Clock, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StatusCardsProps {
  stats?: {
    messagestoday: number;
    avgResponseTime: number;
    errorRate: number;
    totalMessages: number;
  };
  loading: boolean;
}

export default function StatusCards({ stats, loading }: StatusCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="status-cards">
      <Card data-testid="card-service-status">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Service Status</p>
              <div className="flex items-center space-x-2 mt-1">
                <div className="status-indicator status-online">
                  <div className="w-8"></div>
                </div>
                <span className="text-lg font-semibold text-green-500" data-testid="service-status">Online</span>
              </div>
            </div>
            <div className="p-3 bg-green-500/10 rounded-lg">
              <CheckCircle className="text-green-500 text-xl" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-messages-today">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Messages Today</p>
              <p className="text-2xl font-bold mt-1" data-testid="messages-today-count">
                {stats?.messagestoday || 0}
              </p>
            </div>
            <div className="p-3 bg-primary/10 rounded-lg">
              <MessageCircle className="text-primary text-xl" />
            </div>
          </div>
          <p className="text-xs text-green-500 mt-2">
            <span className="inline-block w-3 text-center">↗</span>
            <span data-testid="messages-change">+12% from yesterday</span>
          </p>
        </CardContent>
      </Card>

      <Card data-testid="card-response-time">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Response Time</p>
              <p className="text-2xl font-bold mt-1" data-testid="avg-response-time">
                {stats?.avgResponseTime ? `${(stats.avgResponseTime / 1000).toFixed(1)}s` : "0.0s"}
              </p>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-lg">
              <Clock className="text-amber-500 text-xl" />
            </div>
          </div>
          <p className="text-xs text-green-500 mt-2">
            <span className="inline-block w-3 text-center">↘</span>
            <span data-testid="response-time-change">-200ms from average</span>
          </p>
        </CardContent>
      </Card>

      <Card data-testid="card-error-rate">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Error Rate</p>
              <p className="text-2xl font-bold mt-1" data-testid="error-rate">
                {stats?.errorRate ? `${stats.errorRate}%` : "0.0%"}
              </p>
            </div>
            <div className="p-3 bg-red-500/10 rounded-lg">
              <AlertTriangle className="text-red-500 text-xl" />
            </div>
          </div>
          <p className="text-xs text-green-500 mt-2">
            <span className="inline-block w-3 text-center">↘</span>
            <span data-testid="error-rate-change">-0.1% from last week</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
