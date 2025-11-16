import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, LogOut } from "lucide-react";
import { toast } from "sonner";
import HealthRecords from "@/components/dashboard/HealthRecords";
import VaccinationSchedule from "@/components/dashboard/VaccinationSchedule";
import HealthChat from "@/components/dashboard/HealthChat";
import HealthImages from "@/components/dashboard/HealthImages";
import Reminders from "@/components/dashboard/Reminders";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const Dashboard = () => {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
      } else {
        navigate("/auth");
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
      } else {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <nav className="bg-card border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold">HealthFit AI</span>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <Button
                variant="outline"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                {t('logout')}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Welcome Back!</h1>
          <p className="text-muted-foreground">
            Manage your health records and get AI-powered assistance
          </p>
        </div>

        <Tabs defaultValue="chat" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto">
            <TabsTrigger value="chat">{t('aiChat')}</TabsTrigger>
            <TabsTrigger value="records">{t('healthRecords')}</TabsTrigger>
            <TabsTrigger value="vaccinations">{t('vaccinations')}</TabsTrigger>
            <TabsTrigger value="images">{t('healthImages')}</TabsTrigger>
            <TabsTrigger value="reminders">{t('reminders')}</TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="space-y-4">
            <HealthChat userId={user?.id || ""} />
          </TabsContent>

          <TabsContent value="records" className="space-y-4">
            <HealthRecords userId={user?.id || ""} />
          </TabsContent>

          <TabsContent value="vaccinations" className="space-y-4">
            <VaccinationSchedule userId={user?.id || ""} />
          </TabsContent>

          <TabsContent value="images" className="space-y-4">
            <HealthImages userId={user?.id || ""} />
          </TabsContent>

          <TabsContent value="reminders" className="space-y-4">
            <Reminders userId={user?.id || ""} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
