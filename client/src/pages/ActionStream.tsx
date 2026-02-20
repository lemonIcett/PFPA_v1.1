import { Sidebar } from "@/components/layout/Sidebar";
import { usePredictions } from "@/hooks/use-predictions";
import { PredictionFeed } from "@/components/dashboard/PredictionFeed";
import { 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Filter
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type FilterType = 'all' | 'pending' | 'approved' | 'rejected' | 'auto_executed';

export default function ActionStream() {
  const { data: predictions, isLoading } = usePredictions();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredPredictions = predictions?.filter(p => 
    filter === 'all' ? true : p.status === filter
  ) || [];

  // Sort by date desc
  filteredPredictions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const stats = {
    total: predictions?.length || 0,
    approved: predictions?.filter(p => p.status === 'approved').length || 0,
    rejected: predictions?.filter(p => p.status === 'rejected').length || 0,
    auto: predictions?.filter(p => p.status === 'auto_executed').length || 0,
  };

  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      
      <main className="p-8 max-w-5xl mx-auto space-y-8">
        <header>
          <h2 className="text-3xl font-bold font-display text-white mb-2">Action Stream</h2>
          <p className="text-muted-foreground">Review current predictions and history of system actions.</p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-xl flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-bold text-white mb-1">{stats.total}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Events</span>
          </div>
          <div className="glass-card p-4 rounded-xl flex flex-col items-center justify-center text-center border-b-2 border-b-green-500">
            <span className="text-3xl font-bold text-green-400 mb-1">{stats.approved}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Approved</span>
          </div>
          <div className="glass-card p-4 rounded-xl flex flex-col items-center justify-center text-center border-b-2 border-b-red-500">
            <span className="text-3xl font-bold text-red-400 mb-1">{stats.rejected}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Rejected</span>
          </div>
          <div className="glass-card p-4 rounded-xl flex flex-col items-center justify-center text-center border-b-2 border-b-primary">
            <span className="text-3xl font-bold text-primary mb-1">{stats.auto}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Auto-Executed</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 pb-4 border-b border-white/5 overflow-x-auto">
          <Filter className="w-4 h-4 text-muted-foreground mr-2" />
          {[
            { id: 'all', label: 'All Events', icon: Activity },
            { id: 'pending', label: 'Pending Review', icon: Clock },
            { id: 'approved', label: 'Approved', icon: CheckCircle2 },
            { id: 'rejected', label: 'Rejected', icon: XCircle },
            { id: 'auto_executed', label: 'Auto-Executed', icon: Activity },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                onClick={() => setFilter(item.id as FilterType)}
                className={cn(
                  "rounded-full px-4 h-9",
                  filter === item.id 
                    ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                    : "bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10"
                )}
              >
                <Icon className="w-3 h-3 mr-2" />
                {item.label}
              </Button>
            )
          })}
        </div>

        {/* Feed */}
        <div className="min-h-[500px]">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 rounded-xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <PredictionFeed predictions={filteredPredictions} />
          )}
        </div>
      </main>
    </div>
  );
}
