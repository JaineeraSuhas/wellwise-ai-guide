import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Fragment, lazy, ReactNode, Suspense } from "react";
import { useProfiles } from "./lib/profiles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const Chat = lazy(() => import("./pages/Chat"));
const Scan = lazy(() => import("./pages/Scan"));
const Tracker = lazy(() => import("./pages/Tracker"));
const HealthCheck = lazy(() => import("./pages/HealthCheck"));
const About = lazy(() => import("./pages/About"));
const Checkup = lazy(() => import("./pages/Checkup"));
const Bmi = lazy(() => import("./pages/Bmi"));
const FirstAid = lazy(() => import("./pages/FirstAid"));

const Hospitals = lazy(() => import("./pages/Hospitals"));

const ForProfile = ({ children }: { children: ReactNode }) => <Fragment key={useProfiles().current.id}>{children}</Fragment>;

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<div className="p-8">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/check" element={<ForProfile><HealthCheck /></ForProfile>} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/tracker" element={<ForProfile><Tracker /></ForProfile>} />
          <Route path="/about" element={<About />} />
          <Route path="/hospitals" element={<Hospitals />} />
          <Route path="/checkup" element={<ForProfile><Checkup /></ForProfile>} />
          <Route path="/bmi" element={<Bmi />} />
          <Route path="/first-aid" element={<FirstAid />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
