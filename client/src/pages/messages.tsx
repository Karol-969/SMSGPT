import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, User, Bot } from "lucide-react";

export default function Messages() {
  const { data: messages, isLoading } = useQuery({
    queryKey: ["/api/messages"],
  });

  if (isLoading) {
    return (
      <>
        <Header title="Messages" description="View all SMS conversations" />
        <div className="p-6 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Messages" description="View all SMS conversations" />
      
      <div className="p-6" data-testid="messages-content">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              All Messages
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!messages || !Array.isArray(messages) || messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No messages yet</p>
                <p className="text-sm">Messages will appear here when you receive SMS</p>
              </div>
            ) : (
              Array.isArray(messages) && messages.map((message: any) => (
                <div key={message.id} className="border border-border rounded-lg p-4 space-y-3" data-testid={`message-${message.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium" data-testid={`phone-${message.id}`}>{message.phoneNumber}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={message.status === "completed" ? "default" : message.status === "failed" ? "destructive" : "secondary"}
                        data-testid={`status-${message.id}`}
                      >
                        {message.status}
                      </Badge>
                      <span className="text-sm text-muted-foreground" data-testid={`time-${message.id}`}>
                        {new Date(message.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex gap-3">
                      <Avatar className="h-6 w-6 flex-shrink-0">
                        <AvatarFallback className="bg-muted">
                          <User className="h-3 w-3" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="message-bubble-received p-3 max-w-sm">
                        <p className="text-sm" data-testid={`incoming-${message.id}`}>{message.incomingMessage}</p>
                      </div>
                    </div>
                    
                    {message.outgoingMessage && (
                      <div className="flex gap-3 justify-end">
                        <div className="message-bubble-sent p-3 max-w-sm">
                          <p className="text-sm" data-testid={`outgoing-${message.id}`}>{message.outgoingMessage}</p>
                        </div>
                        <Avatar className="h-6 w-6 flex-shrink-0">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <Bot className="h-3 w-3" />
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}
                  </div>
                  
                  {message.responseTime && (
                    <div className="text-xs text-muted-foreground" data-testid={`response-time-${message.id}`}>
                      Response time: {message.responseTime}ms
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
