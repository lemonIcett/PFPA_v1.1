import { Sidebar } from "@/components/layout/Sidebar";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { BrainCircuit } from "lucide-react";

// Mock data for charts since we don't have a real history API for charts yet
const confidenceData = [
  { time: '10:00', confidence: 65, auto: 0 },
  { time: '10:05', confidence: 70, auto: 0 },
  { time: '10:10', confidence: 85, auto: 0 },
  { time: '10:15', confidence: 92, auto: 1 },
  { time: '10:20', confidence: 88, auto: 0 },
  { time: '10:25', confidence: 95, auto: 1 },
  { time: '10:30', confidence: 75, auto: 0 },
];

const patternsData = [
  { category: 'Productivity', score: 80 },
  { category: 'Communication', score: 65 },
  { category: 'Health', score: 45 },
  { category: 'System', score: 90 },
];

export default function Intelligence() {
  return (
    <div className="min-h-screen bg-background text-foreground pl-64">
      <Sidebar />
      
      <main className="p-8 max-w-6xl mx-auto space-y-8">
        <header>
          <h2 className="text-3xl font-bold font-display text-white mb-2">System Intelligence</h2>
          <p className="text-muted-foreground">Analysis of prediction accuracy and detected context patterns.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Confidence Trend */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-primary" />
              Confidence Over Time
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={confidenceData}>
                  <defs>
                    <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="confidence" 
                    stroke="#06b6d4" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorConf)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pattern Strength */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-white mb-6">Pattern Recognition Strength</h3>
            <div className="h-[300px] w-full flex items-center justify-center">
               <ResponsiveContainer width="100%" height="100%">
                <LineChart data={patternsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Line 
                    type="step" 
                    dataKey="score" 
                    stroke="#8b5cf6" 
                    strokeWidth={2}
                    dot={{ fill: '#8b5cf6', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Insight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl border-l-4 border-primary">
            <h4 className="text-white font-medium mb-2">High Confidence Context</h4>
            <p className="text-sm text-muted-foreground">
              The system is most accurate (94%) when you are in the <strong>"Coding"</strong> context using VS Code.
            </p>
          </div>
          <div className="glass-card p-6 rounded-xl border-l-4 border-secondary">
            <h4 className="text-white font-medium mb-2">Emerging Pattern</h4>
            <p className="text-sm text-muted-foreground">
              Detected a recurring meeting prep routine every <strong>Tuesday at 9:30 AM</strong>.
            </p>
          </div>
          <div className="glass-card p-6 rounded-xl border-l-4 border-orange-500">
            <h4 className="text-white font-medium mb-2">Optimization Needed</h4>
            <p className="text-sm text-muted-foreground">
              Location-based triggers are currently showing lower confidence (65%). Consider recalibrating.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
