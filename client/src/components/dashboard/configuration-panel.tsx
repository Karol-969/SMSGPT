import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Settings, Save, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";

export default function ConfigurationPanel() {
  const { toast } = useToast();
  const [configs, setConfigs] = useState<Record<string, string>>({});

  const { data: configurations } = useQuery({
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

  return (
    <Card data-testid="configuration-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Quick Configuration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="quick-twilio-phone" data-testid="label-quick-twilio-phone">Twilio Phone Number</Label>
            <Input
              id="quick-twilio-phone"
              data-testid="input-quick-twilio-phone"
              value={configs.twilio_phone_number || ""}
              onChange={(e) => handleConfigChange("twilio_phone_number", e.target.value)}
              placeholder="+1 (555) 123-4567"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="quick-openai-model" data-testid="label-quick-openai-model">OpenAI Model</Label>
            <Select
              value={configs.openai_model || "gpt-5"}
              onValueChange={(value) => handleConfigChange("openai_model", value)}
            >
              <SelectTrigger data-testid="select-quick-openai-model">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-5" data-testid="option-quick-gpt5">gpt-5</SelectItem>
                <SelectItem value="gpt-4" data-testid="option-quick-gpt4">gpt-4</SelectItem>
                <SelectItem value="gpt-3.5-turbo" data-testid="option-quick-gpt35">gpt-3.5-turbo</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="quick-max-length" data-testid="label-quick-max-length">Max Response Length</Label>
            <Input
              id="quick-max-length"
              data-testid="input-quick-max-length"
              type="number"
              value={configs.max_response_length || "160"}
              onChange={(e) => handleConfigChange("max_response_length", e.target.value)}
              placeholder="160"
            />
          </div>
        </div>
        
        <div className="mt-6 flex space-x-3">
          <Button 
            onClick={handleSave}
            disabled={saveConfigMutation.isPending}
            data-testid="button-quick-save"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveConfigMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
          <Button 
            variant="secondary" 
            onClick={handleReset}
            data-testid="button-quick-reset"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Default
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
