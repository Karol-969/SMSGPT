import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Filter, Download } from "lucide-react";

interface ActivityLogProps {
  messages?: any[];
  loading: boolean;
}

export default function ActivityLog({ messages, loading }: ActivityLogProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "failed":
        return "destructive";
      case "processing":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getActivityType = (message: any) => {
    if (message.status === "completed") {
      return "ChatGPT Response";
    } else if (message.status === "processing") {
      return "Processing";
    } else if (message.status === "failed") {
      return "Failed SMS";
    } else {
      return "Incoming SMS";
    }
  };

  const recentActivity = messages?.slice(0, 10) || [];

  return (
    <Card data-testid="activity-log-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activity Log
          </CardTitle>
          <div className="flex space-x-2">
            <Button variant="ghost" size="sm" data-testid="filter-activity">
              <Filter className="h-4 w-4 mr-1" />
              Filter
            </Button>
            <Button variant="ghost" size="sm" data-testid="export-activity">
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {recentActivity.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No activity yet</p>
            <p className="text-sm">Activity will appear here as messages are processed</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Phone Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Response Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentActivity.map((message) => (
                  <tr key={message.id} className="hover:bg-muted/50" data-testid={`activity-row-${message.id}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" data-testid={`activity-time-${message.id}`}>
                      {new Date(message.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" data-testid={`activity-phone-${message.id}`}>
                      {message.phoneNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap" data-testid={`activity-type-${message.id}`}>
                      <Badge variant="outline">
                        {getActivityType(message)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap" data-testid={`activity-status-${message.id}`}>
                      <Badge variant={getStatusBadgeVariant(message.status)}>
                        {message.status === "completed" ? "Success" : message.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" data-testid={`activity-response-time-${message.id}`}>
                      {message.responseTime ? `${message.responseTime}ms` : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {recentActivity.length > 0 && (
          <div className="px-6 py-4 border-t border-border">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground" data-testid="activity-pagination-info">
                Showing 1-{Math.min(10, recentActivity.length)} of {messages?.length || 0} entries
              </p>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" disabled data-testid="activity-previous">
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled data-testid="activity-next">
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
