import { Sidebar } from "@/components/layout/Sidebar";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Loader2, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { data: preferences, isLoading } = usePreferences();
  const { mutate: update, isPending } = useUpdatePreferences();
  const { toast } = useToast();

  const [localPrefs, setLocalPrefs] = useState({
    autoExecuteConfidenceThreshold: 90,
    notificationsEnabled: true,
    theme: 'dark'
  });

  useEffect(() => {
    if (preferences) {
      setLocalPrefs({
        autoExecuteConfidenceThreshold: preferences.autoExecuteConfidenceThreshold,
        notificationsEnabled: preferences.notificationsEnabled,
        theme: preferences.theme
      });
    }
  }, [preferences]);

  const handleSave = () => {
    update(localPrefs, {
      onSuccess: () => {
        toast({
          title: "Settings Saved",
          description: "Your preferences have been updated successfully.",
        });
      }
    });
  };

  if (isLoading) return <div className="min-h-screen bg-background pl-64 flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      
      <main className="p-8 max-w-3xl mx-auto space-y-8">
        <header>
          <h2 className="text-3xl font-bold font-display text-white mb-2">Settings</h2>
          <p className="text-muted-foreground">Configure automation thresholds and system behavior.</p>
        </header>

        <div className="space-y-6">
          {/* Automation Section */}
          <div className="glass-panel p-8 rounded-2xl space-y-8">
            <h3 className="text-xl font-semibold text-white border-b border-white/5 pb-4">Automation Control</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-medium text-white">Auto-Execute Threshold</label>
                  <span className="text-primary font-bold">{localPrefs.autoExecuteConfidenceThreshold}%</span>
                </div>
                <Slider 
                  value={[localPrefs.autoExecuteConfidenceThreshold]} 
                  onValueChange={(val) => setLocalPrefs(prev => ({ ...prev, autoExecuteConfidenceThreshold: val[0] }))}
                  max={100} 
                  min={50} 
                  step={5}
                  className="py-4"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Predictions with confidence scores above this value will be executed automatically without requiring approval.
                  <br/>Recommended: <strong>90%</strong> for safety.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-white block">System Notifications</label>
                  <p className="text-xs text-muted-foreground">Receive alerts when manual approval is required.</p>
                </div>
                <Switch 
                  checked={localPrefs.notificationsEnabled}
                  onCheckedChange={(val) => setLocalPrefs(prev => ({ ...prev, notificationsEnabled: val }))}
                />
              </div>
            </div>
          </div>

          {/* Data Section */}
          <div className="glass-panel p-8 rounded-2xl space-y-6">
             <h3 className="text-xl font-semibold text-white border-b border-white/5 pb-4">Privacy & Data</h3>
             
             <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
                <h4 className="text-red-400 font-medium mb-1">Clear Context History</h4>
                <p className="text-xs text-muted-foreground mb-4">
                  Permanently remove all logged context data. This will reset the prediction model's learning progress.
                </p>
                <Button variant="destructive" size="sm">
                  Clear All Data
                </Button>
             </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              size="lg" 
              onClick={handleSave} 
              disabled={isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
