import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, RotateCcw, Settings } from "lucide-react";
import { useState, useEffect } from "react";

export default function Configuration() {
  const { toast } = useToast();
  const [configs, setConfigs] = useState<Record<string, string>>({});

  const { data: configurations, isLoading } = useQuery({
    queryKey: ["/api/configurations"],
  });

  const saveConfigMutation = useMutation({
    mutationFn: async (config: { key: string; value: string; description?: string }) => {
      const response = await apiRequest("POST", "/api/configurations", config);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/configurations"] });
      toast({
        title: "Configuration saved",
        description: "Settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save configuration.",
        variant: "destructive",
      });
    },
  });

  const testConnectionsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/test-connections", {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Connection test completed",
        description: `OpenAI: ${data.openai.success ? "✓" : "✗"}, Twilio: ${data.twilio.success ? "✓" : "✗"}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/system-status"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to test connections.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (configurations) {
      const configMap: Record<string, string> = {};
      Array.isArray(configurations) && configurations.forEach((config: any) => {
        configMap[config.key] = config.value;
      });
      setConfigs(configMap);
    }
  }, [configurations]);

  const handleConfigChange = (key: string, value: string) => {
    setConfigs(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    Object.entries(configs).forEach(([key, value]) => {
      const originalConfig = Array.isArray(configurations) ? configurations.find((c: any) => c.key === key) : null;
      if (originalConfig?.value !== value) {
        saveConfigMutation.mutate({
          key,
          value,
          description: originalConfig?.description,
        });
      }
    });
  };

  const handleReset = () => {
    if (configurations) {
      const configMap: Record<string, string> = {};
      Array.isArray(configurations) && configurations.forEach((config: any) => {
        configMap[config.key] = config.value;
      });
      setConfigs(configMap);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header title="Configuration" description="Configure your SMS bot settings" />
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Configuration" description="Configure your SMS bot settings" />
      
      <div className="p-6 space-y-6" data-testid="configuration-content">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="twilio-phone" data-testid="label-twilio-phone">Twilio Phone Number</Label>
                <Input
                  id="twilio-phone"
                  data-testid="input-twilio-phone"
                  value={configs.twilio_phone_number || ""}
                  onChange={(e) => handleConfigChange("twilio_phone_number", e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="openai-model" data-testid="label-openai-model">OpenAI Model</Label>
                <Select
                  value={configs.openai_model || "gpt-5"}
                  onValueChange={(value) => handleConfigChange("openai_model", value)}
                >
                  <SelectTrigger data-testid="select-openai-model">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-5" data-testid="option-gpt5">gpt-5</SelectItem>
                    <SelectItem value="gpt-4" data-testid="option-gpt4">gpt-4</SelectItem>
                    <SelectItem value="gpt-3.5-turbo" data-testid="option-gpt35">gpt-3.5-turbo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="max-length" data-testid="label-max-length">Max Response Length</Label>
                <Input
                  id="max-length"
                  data-testid="input-max-length"
                  type="number"
                  value={configs.max_response_length || "160"}
                  onChange={(e) => handleConfigChange("max_response_length", e.target.value)}
                  placeholder="160"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="system-prompt" data-testid="label-system-prompt">System Prompt</Label>
              <Textarea
                id="system-prompt"
                data-testid="textarea-system-prompt"
                value={configs.system_prompt || ""}
                onChange={(e) => handleConfigChange("system_prompt", e.target.value)}
                placeholder="You are a helpful assistant that responds to SMS messages..."
                rows={4}
              />
            </div>
            
            <div className="flex gap-3">
              <Button 
                onClick={handleSave}
                disabled={saveConfigMutation.isPending}
                data-testid="button-save-config"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveConfigMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button 
                variant="secondary" 
                onClick={handleReset}
                data-testid="button-reset-config"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset to Default
              </Button>
              <Button 
                variant="outline" 
                onClick={() => testConnectionsMutation.mutate()}
                disabled={testConnectionsMutation.isPending}
                data-testid="button-test-connections"
              >
                {testConnectionsMutation.isPending ? "Testing..." : "Test Connections"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
