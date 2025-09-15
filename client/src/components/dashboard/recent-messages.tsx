import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, User, Bot } from "lucide-react";
import { Link } from "wouter";

interface RecentMessagesProps {
  messages?: any[];
  loading: boolean;
}

export default function RecentMessages({ messages, loading }: RecentMessagesProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Messages</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const recentMessages = messages?.slice(0, 5) || [];

  return (
    <Card data-testid="recent-messages-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Recent Messages
          </CardTitle>
          <Link href="/messages">
            <Button variant="ghost" size="sm" data-testid="view-all-messages">
              View All
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        {recentMessages.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No messages yet</p>
            <p className="text-sm">Messages will appear here when you receive SMS</p>
          </div>
        ) : (
          recentMessages.map((message) => (
            <div key={message.id} className="space-y-3" data-testid={`recent-message-${message.id}`}>
              <div className="flex space-x-3">
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarFallback className="bg-muted">
                    <User className="text-muted-foreground text-xs" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="message-bubble-received rounded-lg p-3 max-w-sm">
                    <p className="text-sm" data-testid={`recent-incoming-${message.id}`}>{message.incomingMessage}</p>
                    <p className="text-xs text-muted-foreground mt-1" data-testid={`recent-phone-${message.id}`}>
                      {message.phoneNumber} • {new Date(message.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
              {message.outgoingMessage && (
                <div className="flex space-x-3 justify-end">
                  <div className="flex-1"></div>
                  <div className="max-w-sm">
                    <div className="message-bubble-sent rounded-lg p-3">
                      <p className="text-sm" data-testid={`recent-outgoing-${message.id}`}>{message.outgoingMessage}</p>
                      <p className="text-xs opacity-70 mt-1">ChatGPT • {new Date(message.createdAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="text-xs" />
                    </AvatarFallback>
                  </Avatar>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
