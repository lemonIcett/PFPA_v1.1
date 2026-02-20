import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
  delay?: number;
}

export function StatCard({ title, value, icon, subtitle, trend, className, delay = 0 }: StatCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1 }}
      className={cn("glass-card p-6 rounded-2xl relative overflow-hidden group", className)}
    >
      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
        {icon}
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-white/5 text-primary ring-1 ring-white/10">
            {icon}
          </div>
          <h3 className="text-sm font-medium text-muted-foreground font-display uppercase tracking-wider">{title}</h3>
        </div>
        
        <div className="flex items-baseline gap-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">{value}</h2>
        </div>
        
        {subtitle && (
          <p className={cn(
            "text-xs mt-2 font-medium",
            trend === "up" ? "text-green-400" : 
            trend === "down" ? "text-red-400" : "text-muted-foreground"
          )}>
            {subtitle}
          </p>
        )}
      </div>
      
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary/0 via-primary/50 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </motion.div>
  );
}
