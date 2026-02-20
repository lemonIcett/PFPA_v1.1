import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActOnPrediction } from "@/hooks/use-predictions";
import type { PredictionWithAction } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export function PredictionFeed({ predictions }: { predictions: PredictionWithAction[] }) {
  const { mutate: act, isPending } = useActOnPrediction();

  if (predictions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center p-8 border border-dashed border-white/10 rounded-2xl bg-white/5">
        <Zap className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-white">No Pending Actions</h3>
        <p className="text-muted-foreground text-sm mt-2">The system is observing your context...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {predictions.map((prediction, index) => (
          <motion.div
            key={prediction.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: index * 0.1 }}
            className="glass-card p-5 rounded-xl border-l-4 border-l-primary group"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                    {prediction.action.category}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(prediction.createdAt), { addSuffix: true })}
                  </span>
                </div>
                
                <h4 className="text-lg font-semibold text-white mb-1 group-hover:text-primary transition-colors">
                  {prediction.predictedIntent}
                </h4>
                
                <p className="text-sm text-muted-foreground mb-3">
                  Suggested Action: <span className="text-white font-medium">{prediction.action.name}</span>
                </p>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-secondary/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${prediction.confidenceScore}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-primary to-secondary"
                    />
                  </div>
                  <span className="text-xs font-bold text-primary">{prediction.confidenceScore}% Confidence</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20 hover:text-green-400"
                  onClick={() => act({ id: prediction.id, action: 'approve' })}
                  disabled={isPending}
                >
                  <Check className="w-4 h-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20 hover:text-red-400"
                  onClick={() => act({ id: prediction.id, action: 'reject' })}
                  disabled={isPending}
                >
                  <X className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
