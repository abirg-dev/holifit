'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import Shell from "@/components/shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { db } from "@/lib/firebase";
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { format } from "date-fns";
import { Utensils, Droplets, Flame, TrendingUp, Plus, Minus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

function MacroCircle({ label, current, goal, color, size = 40 }: { label: string, current: number, goal: number, color: string, size?: number }) {
  return null;
}

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const [dailyLog, setDailyLog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!user) return;

    const logId = `${user.uid}_${today}`;
    const logRef = doc(db, 'dailyLogs', logId);

    const unsub = onSnapshot(logRef, (docSnap) => {
      if (docSnap.exists()) {
        setDailyLog(docSnap.data());
      } else {
        // Initialize log for today
        const initialLog = {
          userId: user.uid,
          date: today,
          consumedCalories: 0,
          consumedWater: 0,
          meals: [],
          workouts: [],
          macros: {
            protein: 0,
            carbs: 0,
            fats: 0,
            fibre: 0
          }
        };
        setDoc(logRef, initialLog);
        setDailyLog(initialLog);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [user, today]);

  const addWater = async (amount: number) => {
    if (!user) return;
    const logId = `${user.uid}_${today}`;
    const newValue = Math.max(0, (dailyLog?.consumedWater || 0) + amount);
    try {
      await setDoc(doc(db, 'dailyLogs', logId), {
        userId: user.uid,
        date: today,
        consumedWater: newValue
      }, { merge: true });
      if (amount > 0) toast.success("Added 250ml water");
      else toast.info("Removed 250ml water");
    } catch (error) {
      console.error("Update water error:", error);
      toast.error("Failed to update water");
    }
  };

  if (loading || !profile) return <Shell><div>Loading dashboard...</div></Shell>;

  const calGoal = profile.goals?.dailyCalories || 2000;
  const calPercent = Math.min((dailyLog?.consumedCalories || 0) / calGoal * 100, 100);
  
  const waterGoal = profile.goals?.dailyWater || 2.5;
  const waterPercent = Math.min((dailyLog?.consumedWater || 0) / waterGoal * 100, 100);

  const macros = dailyLog?.macros || { protein: 0, carbs: 0, fats: 0, fibre: 0 };

  // Macro Goals (Estimates based on calories if not specifically set)
  const macroGoals = {
    protein: (calGoal * 0.3) / 4,
    carbs: (calGoal * 0.45) / 4,
    fats: (calGoal * 0.25) / 9,
    fibre: 25
  };

  // Improved mock data for chart with more metrics
  const chartData = [
    { name: 'Mon', calories: 1800, water: 2.1, burnout: 300 },
    { name: 'Tue', calories: 2100, water: 2.5, burnout: 450 },
    { name: 'Wed', calories: 1600, water: 1.8, burnout: 200 },
    { name: 'Thu', calories: 1900, water: 2.0, burnout: 350 },
    { name: 'Fri', calories: 2200, water: 2.8, burnout: 500 },
    { name: 'Sat', calories: 1700, water: 2.2, burnout: 150 },
    { name: 'Sun', calories: dailyLog?.consumedCalories || 0, water: dailyLog?.consumedWater || 0, burnout: dailyLog?.workouts?.reduce((acc: number, curr: any) => acc + curr.caloriesBurned, 0) || 0 },
  ];

  return (
    <Shell>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Namaste, {profile.name?.split(' ')[0]}!</h1>
            <p className="text-stone-500">Your holistic summary for today.</p>
          </div>
        </header>

{/* Goals and Progress Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Calories', current: dailyLog?.consumedCalories || 0, goal: calGoal, unit: 'kcal' },
            { label: 'Protein', current: macros.protein || 0, goal: macroGoals.protein, unit: 'g' },
            { label: 'Carbs', current: macros.carbs || 0, goal: macroGoals.carbs, unit: 'g' },
            { label: 'Fats', current: macros.fats || 0, goal: macroGoals.fats, unit: 'g' }
          ].map((metric, i) => {
            const left = Math.max(0, metric.goal - metric.current);
            return (
              <Card key={i} className="border-stone-100 shadow-sm p-4 bg-white flex flex-col justify-between hover:border-stone-200 transition-all">
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{metric.label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-black text-stone-900">{Math.round(metric.current)}</span>
                    <span className="text-[10px] font-bold text-stone-300">/ {Math.round(metric.goal)} {metric.unit}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] font-bold mb-1">
                    <span className={cn((metric.current / metric.goal) >= 1 ? "text-amber-500" : "text-emerald-500")}>
                      {Math.round((metric.current / metric.goal) * 100)}%
                    </span>
                    <span className="text-stone-400">{Math.round(left)} {metric.unit} left</span>
                  </div>
                  <Progress value={(metric.current / metric.goal) * 100} className="h-1 bg-stone-100" />
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Water Card */}
          <Card className="border-stone-200 shadow-sm h-full md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-stone-500 flex items-center gap-2 uppercase tracking-wider">
                <Droplets className="w-4 h-4 text-blue-500" /> Water Intake
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{dailyLog?.consumedWater?.toFixed(1) || '0.0'}</span>
                  <span className="text-stone-400 font-medium">/ {waterGoal} L</span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="icon" 
                    variant="outline" 
                    onClick={() => addWater(-0.25)}
                    className="rounded-full h-10 w-10 border-stone-200 text-stone-400 hover:text-stone-600 hover:bg-stone-50"
                  >
                    <Minus className="w-5 h-5" />
                  </Button>
                  <Button 
                    size="icon" 
                    variant="outline" 
                    onClick={() => addWater(0.25)}
                    className="rounded-full h-10 w-10 border-blue-200 text-blue-600 hover:bg-blue-50"
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
              </div>
              <Progress value={waterPercent} className="h-2 mt-4 bg-stone-100" />
              <div className="mt-4 flex justify-between text-xs text-stone-500 font-medium">
                <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">Stay Hydrated</span>
                <span className="font-bold text-stone-900">{Math.max(0, Math.round(waterGoal * 4 - (dailyLog?.consumedWater || 0) * 4))} glasses left</span>
              </div>
            </CardContent>
          </Card>

          {/* Workout Card */}
          <Card className="border-stone-200 shadow-sm h-full md:col-span-2 bg-stone-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <Flame className="w-24 h-24" />
            </div>
            <CardHeader className="pb-2 text-stone-400">
              <CardTitle className="text-sm font-medium flex items-center gap-2 uppercase tracking-wider">
                <Flame className="w-4 h-4 text-red-500" /> Today&apos;s Workout
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col justify-between py-2 flex-1">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-5xl font-black mb-1">
                    {dailyLog?.workouts?.length > 0 ? dailyLog.workouts.reduce((acc: any, curr: any) => acc + curr.caloriesBurned, 0) : 0}
                  </p>
                  <p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">Total calories burned</p>
                </div>
                <div className="text-right">
                   <p className="text-2xl font-black">{dailyLog?.workouts?.reduce((acc: number, curr: any) => acc + curr.duration, 0) || 0}</p>
                   <p className="text-stone-500 text-[10px] font-bold uppercase tracking-widest">Minutes</p>
                </div>
              </div>
              
              <div className="mt-8 flex gap-4">
                 <Link href="/workout" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), "bg-white/10 border-white/20 text-white rounded-full hover:bg-white hover:text-stone-900 font-bold px-6")}>
                    Log Session
                 </Link>
                 <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-stone-500">
                    <TrendingUp className="w-3 h-3" />
                    {dailyLog?.workouts?.length || 0} sessions today
                 </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 7-Day Trend Chart */}
        <Card className="border-stone-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-8">
            <div>
              <CardTitle className="text-lg font-bold">Weekly Performance</CardTitle>
              <CardDescription>Comprehensive health metrics overview</CardDescription>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-stone-900" /> Calories</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-400" /> Water</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-400" /> Burnout</div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1c1917" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1c1917" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#a8a29e', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis hide yAxisId="cal" />
                  <YAxis hide yAxisId="water" />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area 
                    yAxisId="cal"
                    type="monotone" 
                    dataKey="calories" 
                    stroke="#1c1917" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorCal)" 
                    name="Calories Consumed (kcal)"
                  />
                  <Area 
                    yAxisId="water"
                    type="monotone" 
                    dataKey="water" 
                    stroke="#60a5fa" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorWater)" 
                    name="Water Intake (L)"
                  />
                  <Area 
                    yAxisId="cal"
                    type="monotone" 
                    dataKey="burnout" 
                    stroke="#f87171" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fill="transparent"
                    name="Calories Burned (kcal)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
}
