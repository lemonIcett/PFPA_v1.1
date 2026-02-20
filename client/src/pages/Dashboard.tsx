import { Sidebar } from "@/components/layout/Sidebar";
import { StatCard } from "@/components/dashboard/StatCard";
import { PredictionFeed } from "@/components/dashboard/PredictionFeed";
import { usePredictions } from "@/hooks/use-predictions";
import { useContextLogs } from "@/hooks/use-context";
import { 
  Zap, 
  MapPin, 
  Clock, 
  Smartphone, 
  Wifi, 
  Cpu 
} from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: predictions, isLoading: isLoadingPreds } = usePredictions();
  const { data: contextLogs } = useContextLogs(1); // Get latest log

  const latestContext = contextLogs?.[0]?.data as any || {};
  const currentTime = format(new Date(), "h:mm a");
  
  // Filter only pending predictions for the dashboard feed
  const pendingPredictions = predictions?.filter(p => p.status === 'pending') || [];
  const autoExecutedCount = predictions?.filter(p => p.status === 'auto_executed').length || 0;

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      
      <main className="p-8 max-w-7xl mx-auto space-y-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold font-display text-white mb-2">System Overview</h2>
            <p className="text-muted-foreground">Real-time context monitoring and predictive analysis.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium animate-pulse">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            System Active
          </div>
        </header>

        {/* Context Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Current Time" 
            value={currentTime} 
            icon={<Clock className="w-6 h-6" />}
            subtitle="Local Time Zone"
            delay={0}
          />
          <StatCard 
            title="Location" 
            value={latestContext.location || "Simulated Lab"} 
            icon={<MapPin className="w-6 h-6" />}
            subtitle="GPS Accurate"
            className="border-primary/20"
            delay={1}
          />
          <StatCard 
            title="Active Context" 
            value={latestContext.appName || "VS Code"} 
            icon={<Smartphone className="w-6 h-6" />}
            subtitle="Focus Mode Detected"
            delay={2}
          />
          <StatCard 
            title="Auto-Executions" 
            value={autoExecutedCount} 
            icon={<Zap className="w-6 h-6" />}
            subtitle="Actions this session"
            trend="up"
            delay={3}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold font-display text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-primary" />
                Live Prediction Stream
              </h3>
              <span className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded">
                Polling every 5s
              </span>
            </div>
            
            {isLoadingPreds ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-40 rounded-xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : (
              <PredictionFeed predictions={pendingPredictions} />
            )}
          </div>

          {/* Side Panel - System Health */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold font-display text-white flex items-center gap-2">
              <Wifi className="w-5 h-5 text-secondary" />
              System Status
            </h3>
            
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Context Engine</span>
                  <span className="text-green-400">Connected</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-green-500 rounded-full" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Prediction Model</span>
                  <span className="text-primary">Idle (Waiting for input)</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-primary rounded-full animate-pulse" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Latency</span>
                  <span className="text-white">24ms</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-1/4 bg-secondary rounded-full" />
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/5">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  PFPA v1 is running in simulation mode. Context data is being synthesized based on typical user patterns.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
