import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

// Pages
import Dashboard from "@/pages/Dashboard";
import ActionStream from "@/pages/ActionStream";
import Intelligence from "@/pages/Intelligence";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";

function PrivateRoute({ component: Component, ...rest }: any) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <Component {...rest} />;
}

// Landing page for unauthenticated users
function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary rounded-full blur-[128px]" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-8">
          <h1 className="text-6xl md:text-8xl font-bold font-display tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/50 mb-4">
            PFPA <span className="text-primary">v1</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground font-light leading-relaxed">
            The <span className="text-white font-medium">Prompt-Free Proactive AI</span> system. <br/>
            Ambient intelligence that anticipates your needs before you ask.
          </p>
          
          <div className="pt-8">
            <a 
              href="/api/login" 
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-primary-foreground bg-primary rounded-full hover:bg-primary/90 transition-all shadow-[0_0_40px_rgba(6,182,212,0.3)] hover:shadow-[0_0_60px_rgba(6,182,212,0.5)] hover:-translate-y-1"
            >
              Initialize System
            </a>
          </div>
        </div>

        <div className="absolute bottom-12 left-0 w-full flex justify-center gap-12 text-sm text-muted-foreground font-mono opacity-50">
          <span>CONTEXT_AWARENESS: ACTIVE</span>
          <span>PREDICTION_ENGINE: READY</span>
          <span>SECURE_CORE: ONLINE</span>
        </div>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/">
        {isAuthenticated ? <Dashboard /> : <LandingPage />}
      </Route>
      <Route path="/action-stream">
        {() => <PrivateRoute component={ActionStream} />}
      </Route>
      <Route path="/intelligence">
        {() => <PrivateRoute component={Intelligence} />}
      </Route>
      <Route path="/settings">
        {() => <PrivateRoute component={Settings} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
