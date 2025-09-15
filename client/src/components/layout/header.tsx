import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { Bell, Plus } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  title: string;
  description?: string;
  showTestSMS?: boolean;
}

export default function Header({ title, description, showTestSMS = false }: HeaderProps) {
  const { toast } = useToast();
  const [testSMSOpen, setTestSMSOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");

  const testSMSMutation = useMutation({
    mutationFn: async (data: { to: string; message: string }) => {
      const response = await apiRequest("POST", "/api/test-sms", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Test SMS sent",
          description: "SMS has been sent successfully.",
        });
        setTestSMSOpen(false);
        setPhoneNumber("");
        setMessage("");
      } else {
        toast({
          title: "Failed to send SMS",
          description: data.error || "Unknown error occurred.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send test SMS.",
        variant: "destructive",
      });
    },
  });

  const handleSendTestSMS = () => {
    if (!phoneNumber || !message) {
      toast({
        title: "Validation Error",
        description: "Phone number and message are required.",
        variant: "destructive",
      });
      return;
    }

    testSMSMutation.mutate({ to: phoneNumber, message });
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="header-title">{title}</h1>
          {description && (
            <p className="text-muted-foreground" data-testid="header-description">{description}</p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors" data-testid="notifications-button">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
          </button>
          {showTestSMS && (
            <Dialog open={testSMSOpen} onOpenChange={setTestSMSOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-test-sms">
                  <Plus className="h-4 w-4 mr-2" />
                  Test SMS
                </Button>
              </DialogTrigger>
              <DialogContent data-testid="test-sms-dialog">
                <DialogHeader>
                  <DialogTitle>Send Test SMS</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" data-testid="label-test-phone">Phone Number</Label>
                    <Input
                      id="phone"
                      data-testid="input-test-phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message" data-testid="label-test-message">Message</Label>
                    <Textarea
                      id="message"
                      data-testid="textarea-test-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Enter your test message..."
                      rows={3}
                    />
                  </div>
                  <Button 
                    onClick={handleSendTestSMS}
                    disabled={testSMSMutation.isPending}
                    className="w-full"
                    data-testid="button-send-test-sms"
                  >
                    {testSMSMutation.isPending ? "Sending..." : "Send Test SMS"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </header>
  );
}
