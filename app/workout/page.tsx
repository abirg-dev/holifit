'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import Shell from "@/components/shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc, setDoc } from "firebase/firestore";
import { format } from "date-fns";
import { Dumbbell, Plus, Trash2, Zap, Clock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function WorkoutPage() {
  const { user, profile } = useAuth();
  const [dailyLog, setDailyLog] = useState<any>(null);
  const [workoutType, setWorkoutType] = useState("");
  const [duration, setDuration] = useState("");
  const [calories, setCalories] = useState("");
  const [isLogging, setIsLogging] = useState(false);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!user) return;
    const logId = `${user.uid}_${today}`;
    const unsub = onSnapshot(doc(db, 'dailyLogs', logId), (docSnap) => {
      if (docSnap.exists()) setDailyLog(docSnap.data());
    });
    return () => unsub();
  }, [user, today]);

  // Estimate calories based on MET values
  useEffect(() => {
    if (workoutType && duration && !calories) {
      const weight = profile?.stats?.weight || 70;
      let met = 4; // default moderate
      const type = workoutType.toLowerCase();
      
      // Fine-tuned MET values
      if (type.includes('yoga') || type.includes('stretch')) met = 2.5;
      else if (type.includes('hiit') || type.includes('sprint') || type.includes('crossfit')) met = 12;
      else if (type.includes('running') || type.includes('jogging')) met = 10;
      else if (type.includes('swimming')) met = 8;
      else if (type.includes('cricket') || type.includes('football') || type.includes('soccer')) met = 7;
      else if (type.includes('cycling') || type.includes('bike')) met = 6.5;
      else if (type.includes('gym') || type.includes('strength') || type.includes('weight')) met = 5;
      else if (type.includes('walking') || type.includes('brisk')) met = 3.8;
      else if (type.includes('dance') || type.includes('zumba') || type.includes('aerobics')) met = 6.5;
      else if (type.includes('badminton') || type.includes('tennis')) met = 5.5;
      else if (type.includes('cleaning') || type.includes('housework')) met = 3.3;

      const mins = parseInt(duration);
      if (!isNaN(mins)) {
        const estimated = Math.round(met * weight * (mins / 60));
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCalories(estimated.toString());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workoutType, duration, profile?.stats?.weight]);

  const addWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutType.trim() || !duration || !calories) {
      toast.error("Please fill all fields");
      return;
    }
    if (!user) return;

    setIsLogging(true);
    const logId = `${user.uid}_${today}`;
    const newWorkout = {
      type: workoutType.trim(),
      duration: parseInt(duration),
      caloriesBurned: parseInt(calories),
      timestamp: new Date().toISOString(),
    };

    const currentWorkouts = dailyLog?.workouts || [];

    try {
      await setDoc(doc(db, 'dailyLogs', logId), {
        userId: user.uid,
        date: today,
        workouts: [...currentWorkouts, newWorkout],
      }, { merge: true });
      setWorkoutType("");
      setDuration("");
      setCalories("");
      toast.success("Workout logged!");
    } catch (error) {
      console.error("Log workout error:", error);
      toast.error("Failed to log workout");
    } finally {
      setIsLogging(false);
    }
  };

  const removeWorkout = async (index: number) => {
    if (!user || !dailyLog) return;
    const logId = `${user.uid}_${today}`;
    const newWorkouts = dailyLog.workouts.filter((_: any, i: number) => i !== index);

    try {
      await updateDoc(doc(db, 'dailyLogs', logId), {
        workouts: newWorkouts
      });
      toast.success("Workout removed");
    } catch (error) {
      console.error("Remove workout error:", error);
      toast.error("Failed to remove workout");
    }
  };

  return (
    <Shell>
      <div className="space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 leading-tight">Burn It <span className="text-stone-400 font-light italic">Down.</span></h1>
            <p className="text-stone-500">Record your sweat sessions and track progress.</p>
          </div>
          <Zap className="hidden sm:block w-8 h-8 text-stone-100" />
        </header>

        <div className="flex flex-col gap-8">
          {/* Workout History - AT TOP */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-stone-900 px-1 flex items-center gap-2">
               <Clock className="w-5 h-5 text-stone-400" /> Today&apos;s Sessions
            </h2>
            {dailyLog?.workouts?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {dailyLog.workouts.map((workout: any, index: number) => (
                  <Card key={index} className="border-stone-200 shadow-sm overflow-hidden group hover:border-stone-400 transition-all">
                    <div className="p-4 flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 bg-stone-900 rounded-xl flex items-center justify-center shrink-0 text-white shadow-lg">
                          <Dumbbell className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-900 text-sm">{workout.type}</h3>
                          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">{workout.duration} mins • {format(new Date(workout.timestamp), 'h:mm a')}</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeWorkout(index)}
                        className="h-8 w-8 text-stone-300 hover:text-red-600 hover:bg-red-50 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="bg-stone-50 px-4 py-2 border-t border-stone-100 flex items-center gap-2">
                      <Zap className="w-3 h-3 text-red-500 fill-red-500" />
                      <span className="text-[10px] font-black text-stone-900 uppercase tracking-tighter">{workout.caloriesBurned} kcal burned</span>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed border-2 border-stone-200 bg-white/50 flex flex-col items-center justify-center py-12 text-center rounded-2xl">
                <Dumbbell className="w-10 h-10 text-stone-200 mb-2" />
                <h3 className="text-sm font-bold text-stone-300 uppercase tracking-widest">No active sessions</h3>
              </Card>
            )}
          </div>

          {/* Workout Form */}
          <div className="max-w-2xl">
            <Card className="border-stone-200 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-stone-50 border-b border-stone-100 py-4">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-stone-400">Log New Session</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 pb-2">
                <form onSubmit={addWorkout} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="type" className="text-[10px] font-black uppercase tracking-widest text-stone-400">Workout Type</Label>
                    <Input 
                      id="type" 
                      placeholder="e.g. Strength Training, Yoga, Cricket" 
                      value={workoutType}
                      onChange={(e) => setWorkoutType(e.target.value)}
                      className="border-none bg-stone-50 h-12 rounded-xl focus-visible:ring-stone-900 font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="duration" className="text-[10px] font-black uppercase tracking-widest text-stone-400">Duration (mins)</Label>
                      <Input 
                        id="duration" 
                        type="number" 
                        placeholder="30" 
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="border-none bg-stone-50 h-12 rounded-xl focus-visible:ring-stone-900 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="calories" className="text-[10px] font-black uppercase tracking-widest text-stone-400">Calories Burned</Label>
                      <Input 
                        id="calories" 
                        type="number" 
                        placeholder="Estimate" 
                        value={calories}
                        onChange={(e) => setCalories(e.target.value)}
                        className="border-none bg-stone-50 h-12 rounded-xl focus-visible:ring-stone-900 font-bold"
                      />
                    </div>
                  </div>
                </form>
              </CardContent>
              <CardFooter className="bg-stone-50 border-t border-stone-100 py-4">
                <Button 
                  onClick={addWorkout}
                  disabled={isLogging}
                  className="w-full bg-stone-900 text-white rounded-xl h-12 font-black uppercase tracking-widest hover:bg-stone-800 transition-all shadow-lg"
                >
                  {isLogging ? "Logging..." : "Log Workout Session"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}
