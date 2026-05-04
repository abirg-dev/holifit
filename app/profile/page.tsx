'use client';

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import Shell from "@/components/shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { User, Mail, Calendar, Ruler, Weight, Activity, Target, LogOut, ChevronRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ProfilePage() {
  const { profile, logout, resetData } = useAuth();
  const [resetting, setResetting] = useState(false);

  if (!profile) return null;

  const handleReset = async () => {
    if (confirm("Are you sure you want to reset all your data? This will clear your goals and stats. This cannot be undone.")) {
      setResetting(true);
      try {
        await resetData();
        toast.success("Data reset successfully");
      } catch (error) {
        toast.error("Failed to reset data");
      } finally {
        setResetting(false);
      }
    }
  };

  const stats = [
    { label: 'Age', value: `${profile.stats?.age || '--'} years`, icon: Calendar },
    { label: 'Height', value: `${profile.stats?.height || '--'} cm`, icon: Ruler },
    { label: 'Weight', value: `${profile.stats?.weight || '--'} kg`, icon: Weight },
    { label: 'Activity', value: profile.stats?.activityLevel || 'Not set', icon: Activity },
  ];

  const goals = [
    { label: 'Daily Calories', value: `${profile.goals?.dailyCalories || '--'} kcal`, icon: Target },
    { label: 'Water Target', value: `${profile.goals?.dailyWater || '--'} L`, icon: Target },
    { label: 'Objective', value: profile.goals?.objective || 'Not set', icon: Target },
  ];

  return (
    <Shell>
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 bg-stone-900 rounded-full flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-xl">
            {profile.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{profile.name}</h1>
            <p className="text-stone-500 font-medium">{profile.email}</p>
          </div>
          <Link 
            href="/onboarding" 
            className={cn(
              buttonVariants({ variant: "outline" }), 
              "rounded-full px-6 border-stone-200"
            )}
          >
            Recalculate Goals
          </Link>
        </header>

        <div className="grid grid-cols-1 gap-6">
          <Card className="border-stone-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Body Statistics</CardTitle>
              <CardDescription>Your current body metrics.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-6">
              {stats.map((stat, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-2 text-stone-400">
                    <stat.icon className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">{stat.label}</span>
                  </div>
                  <p className="text-lg font-bold text-stone-900 capitalize">{stat.label === 'Activity' ? stat.value.replace(/([A-Z])/g, ' $1') : stat.value}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-stone-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Calculated Goals</CardTitle>
              <CardDescription>Based on Mifflin-St Jeor formula.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {goals.map((goal, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-stone-50 rounded-xl flex items-center justify-center border border-stone-100">
                      <goal.icon className="w-5 h-5 text-stone-900" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-400 uppercase tracking-widest leading-none mb-1">{goal.label}</p>
                      <p className="text-lg font-bold text-stone-900 capitalize">{goal.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Button 
            variant="ghost" 
            onClick={handleReset}
            disabled={resetting}
            className="w-full justify-between h-16 px-6 text-amber-600 hover:bg-amber-50 rounded-2xl border border-transparent hover:border-amber-100 transition-all font-bold"
          >
            <div className="flex items-center gap-3">
              <RefreshCw className={cn("w-5 h-5", resetting && "animate-spin")} />
              Reset Account Data
            </div>
            <ChevronRight className="w-5 h-5 opacity-30" />
          </Button>

          <Button 
            variant="ghost" 
            onClick={logout}
            className="w-full justify-between h-16 px-6 text-red-600 hover:bg-red-50 rounded-2xl border border-transparent hover:border-red-100 transition-all font-bold"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5" />
              Sign Out
            </div>
            <ChevronRight className="w-5 h-5 opacity-30" />
          </Button>
        </div>
      </div>
    </Shell>
  );
}
