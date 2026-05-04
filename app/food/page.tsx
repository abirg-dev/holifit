'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import Shell from "@/components/shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { INDIAN_FOODS, FoodItem } from "@/lib/food-data";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc, setDoc } from "firebase/firestore";
import { format } from "date-fns";
import { Search, Plus, Minus, Trash2, Clock, Utensils, PieChart, Info } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

const MEAL_TYPES = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'midMorningSnack', label: 'Mid-Morning Snack' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'midAfternoonSnack', label: 'Mid-Afternoon Snack' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'midnightSnack', label: 'Midnight Snack' },
  { id: 'other', label: 'Other' },
];

export default function FoodPage() {
  const { user, profile } = useAuth();
  const [dailyLog, setDailyLog] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMealType, setSelectedMealType] = useState('breakfast');
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!user) return;
    const logId = `${user.uid}_${today}`;
    const unsub = onSnapshot(doc(db, 'dailyLogs', logId), (docSnap) => {
      if (docSnap.exists()) setDailyLog(docSnap.data());
    });
    return () => unsub();
  }, [user, today]);

  const calGoal = profile?.goals?.dailyCalories || 2000;
  const macroGoals = {
    protein: (calGoal * 0.3) / 4,
    carbs: (calGoal * 0.45) / 4,
    fats: (calGoal * 0.25) / 9,
    fibre: 25
  };

  const filteredFoods = INDIAN_FOODS.filter(food => 
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const logFood = async (food: FoodItem, type: string) => {
    if (!user) return;
    const logId = `${user.uid}_${today}`;
    
    const currentMeals = dailyLog?.meals || [];
    const currentMacros = dailyLog?.macros || { protein: 0, carbs: 0, fats: 0, fibre: 0 };
    const currentCalories = dailyLog?.consumedCalories || 0;

    // Check if food already exists in this meal type
    const existingIndex = currentMeals.findIndex((m: any) => m.name === food.name && m.type === type);
    
    let newMeals = [...currentMeals];
    if (existingIndex > -1) {
      newMeals[existingIndex] = {
        ...newMeals[existingIndex],
        quantity: (newMeals[existingIndex].quantity || 1) + 1,
        calories: newMeals[existingIndex].calories + food.calories,
        protein: newMeals[existingIndex].protein + (food.protein || 0),
        carbs: newMeals[existingIndex].carbs + (food.carbs || 0),
        fats: newMeals[existingIndex].fats + (food.fats || 0),
        fibre: newMeals[existingIndex].fibre + (food.fibre || 0),
      };
    } else {
      newMeals.push({
        name: food.name,
        calories: food.calories,
        protein: food.protein || 0,
        carbs: food.carbs || 0,
        fats: food.fats || 0,
        fibre: food.fibre || 0,
        type: type,
        quantity: 1,
        unitCalories: food.calories,
        unitMacros: {
          protein: food.protein || 0,
          carbs: food.carbs || 0,
          fats: food.fats || 0,
          fibre: food.fibre || 0,
        },
        timestamp: new Date().toISOString(),
      });
    }

    try {
      await setDoc(doc(db, 'dailyLogs', logId), {
        userId: user.uid,
        date: today,
        meals: newMeals,
        consumedCalories: currentCalories + food.calories,
        macros: {
          protein: (currentMacros.protein || 0) + (food.protein || 0),
          carbs: (currentMacros.carbs || 0) + (food.carbs || 0),
          fats: (currentMacros.fats || 0) + (food.fats || 0),
          fibre: (currentMacros.fibre || 0) + (food.fibre || 0),
        }
      }, { merge: true });
      toast.success(`Logged ${food.name}`);
    } catch (error) {
      console.error("Log food error:", error);
      toast.error("Failed to log food");
    }
  };

  const updateMealQuantity = async (index: number, delta: number) => {
    if (!user || !dailyLog) return;
    const logId = `${user.uid}_${today}`;
    const meal = dailyLog.meals[index];
    const newQuantity = (meal.quantity || 1) + delta;

    if (newQuantity <= 0) {
      removeMeal(index);
      return;
    }

    const newMeals = [...dailyLog.meals];
    const unitCals = meal.unitCalories || (meal.calories / meal.quantity);
    const unitMacros = meal.unitMacros || {
      protein: meal.protein / meal.quantity,
      carbs: meal.carbs / meal.quantity,
      fats: meal.fats / meal.quantity,
      fibre: meal.fibre / meal.quantity,
    };

    newMeals[index] = {
      ...meal,
      quantity: newQuantity,
      calories: unitCals * newQuantity,
      protein: unitMacros.protein * newQuantity,
      carbs: unitMacros.carbs * newQuantity,
      fats: unitMacros.fats * newQuantity,
      fibre: unitMacros.fibre * newQuantity,
    };

    const diffCals = unitCals * delta;
    const diffMacros = {
      protein: unitMacros.protein * delta,
      carbs: unitMacros.carbs * delta,
      fats: unitMacros.fats * delta,
      fibre: unitMacros.fibre * delta,
    };

    try {
      await updateDoc(doc(db, 'dailyLogs', logId), {
        meals: newMeals,
        consumedCalories: (dailyLog.consumedCalories || 0) + diffCals,
        macros: {
          protein: (dailyLog.macros?.protein || 0) + diffMacros.protein,
          carbs: (dailyLog.macros?.carbs || 0) + diffMacros.carbs,
          fats: (dailyLog.macros?.fats || 0) + diffMacros.fats,
          fibre: (dailyLog.macros?.fibre || 0) + diffMacros.fibre,
        }
      });
    } catch (error) {
      console.error("Update quantity error:", error);
      toast.error("Failed to update quantity");
    }
  };

  const removeMeal = async (index: number) => {
    if (!user || !dailyLog) return;
    const logId = `${user.uid}_${today}`;
    const mealToRemove = dailyLog.meals[index];
    const newMeals = dailyLog.meals.filter((_: any, i: number) => i !== index);
    const currentMacros = dailyLog.macros || { protein: 0, carbs: 0, fats: 0, fibre: 0 };

    try {
      await updateDoc(doc(db, 'dailyLogs', logId), {
        meals: newMeals,
        consumedCalories: Math.max(0, (dailyLog.consumedCalories || 0) - mealToRemove.calories),
        macros: {
          protein: Math.max(0, (currentMacros.protein || 0) - (mealToRemove.protein || 0)),
          carbs: Math.max(0, (currentMacros.carbs || 0) - (mealToRemove.carbs || 0)),
          fats: Math.max(0, (currentMacros.fats || 0) - (mealToRemove.fats || 0)),
          fibre: Math.max(0, (currentMacros.fibre || 0) - (mealToRemove.fibre || 0)),
        }
      });
      toast.success("Meal removed");
    } catch (error) {
      console.error("Remove meal error:", error);
      toast.error("Failed to remove meal");
    }
  };

  return (
    <Shell>
      <div className="space-y-8 pb-10">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 leading-tight">Flavor <span className="text-stone-400 font-light italic">Fuel.</span></h1>
            <p className="text-stone-500">Log your Indian meals and track macros.</p>
          </div>
        </header>

        <div className="flex flex-col gap-8">
          {/* Goals and Progress Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Calories', current: dailyLog?.consumedCalories || 0, goal: calGoal, unit: 'kcal' },
              { label: 'Protein', current: dailyLog?.macros?.protein || 0, goal: macroGoals.protein, unit: 'g' },
              { label: 'Carbs', current: dailyLog?.macros?.carbs || 0, goal: macroGoals.carbs, unit: 'g' },
              { label: 'Fats', current: dailyLog?.macros?.fats || 0, goal: macroGoals.fats, unit: 'g' }
            ].map((metric, i) => {
              const left = Math.max(0, metric.goal - metric.current);
              return (
                <Card key={i} className="border-stone-100 shadow-sm p-4 bg-white flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{metric.label}</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-black text-stone-900">{Math.round(metric.current)}</span>
                      <span className="text-[10px] font-bold text-stone-300">/ {Math.round(metric.goal)} {metric.unit}</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] font-bold mb-1">
                      <span className="text-emerald-500">{Math.round((metric.current / metric.goal) * 100)}%</span>
                      <span className="text-stone-400">{Math.round(left)} {metric.unit} left</span>
                    </div>
                    <Progress value={(metric.current / metric.goal) * 100} className="h-1 bg-stone-100" />
                  </div>
                </Card>
              );
            })}
          </div>

          {/* History / Today's Meals - AT TOP */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
               <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                 <Clock className="w-5 h-5 text-stone-400" /> Today&apos;s Intake
               </h2>
               <div className="text-right">
                  <span className="text-2xl font-black text-stone-900">{dailyLog?.consumedCalories || 0} <span className="text-xs font-bold uppercase text-stone-400">kcal</span></span>
               </div>
            </div>
            
            <Card className="border-stone-200 shadow-sm bg-white overflow-hidden">
               <div className="p-4 bg-stone-50/50 border-b border-stone-100 flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
                  {MEAL_TYPES.map(type => {
                    const mealsOfType = dailyLog?.meals?.filter((m: any) => m.type === type.id) || [];
                    const typeCals = mealsOfType.reduce((acc: number, curr: any) => acc + curr.calories, 0);
                    return (
                      <div key={type.id} className="shrink-0 text-center space-y-1">
                        <div className={cn(
                          "px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors",
                          mealsOfType.length > 0 ? "bg-stone-900 text-white" : "bg-white text-stone-400 border border-stone-100"
                        )}>
                          {type.label}
                        </div>
                        <p className="text-[10px] font-bold text-stone-400">{Math.round(typeCals)} kcal</p>
                      </div>
                    )
                  })}
               </div>
               <ScrollArea className="h-[300px]">
                 <CardContent className="pt-6">
                  <AnimatePresence mode="popLayout">
                    {dailyLog?.meals?.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {dailyLog.meals.map((meal: any, index: number) => (
                          <motion.div 
                            key={`${meal.name}-${meal.type}`}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex items-center justify-between p-4 rounded-xl bg-stone-50 border border-stone-100 group hover:border-stone-200 transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-stone-900 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                                 {MEAL_TYPES.find(m => m.id === meal.type)?.label.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-stone-900 text-sm">{meal.name}</p>
                                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{Math.round(meal.calories)} kcal</p>
                              </div>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                              <div className="flex items-center justify-between sm:justify-start gap-1 bg-white rounded-full border border-stone-200 px-1 py-0.5">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6 rounded-full text-stone-400 hover:text-stone-900"
                                  onClick={() => updateMealQuantity(index, -1)}
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="text-xs font-black min-w-[1.5rem] text-center">{meal.quantity || 1}</span>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6 rounded-full text-stone-400 hover:text-stone-900"
                                  onClick={() => updateMealQuantity(index, 1)}
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeMeal(index)}
                                className="h-8 w-8 text-stone-300 hover:text-red-600 hover:bg-red-50 rounded-full self-end sm:self-auto"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <Utensils className="w-12 h-12 text-stone-100 mb-2" />
                        <p className="text-stone-300 font-bold">No meals logged yet today.</p>
                      </div>
                    )}
                  </AnimatePresence>
                 </CardContent>
               </ScrollArea>
            </Card>
          </div>

          {/* Search Food */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-stone-900 px-1 flex items-center gap-2">
               <Plus className="w-5 h-5 text-stone-400" /> Add to Diary
            </h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                <Input 
                  placeholder="Find your favorite Indian food..." 
                  className="pl-10 py-6 rounded-xl border-stone-200 bg-white shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={selectedMealType} onValueChange={(val) => setSelectedMealType(val || 'breakfast')}>
                <SelectTrigger className="w-full sm:w-44 py-6 rounded-xl border-stone-200 bg-white shadow-sm font-bold text-stone-600">
                  <SelectValue placeholder="Meal Type" />
                </SelectTrigger>
                <SelectContent>
                  {MEAL_TYPES.map(m => (
                    <SelectItem key={m.id} value={m.id} className="font-medium">{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Card className="border-stone-200 shadow-sm overflow-hidden bg-white">
              <ScrollArea className="h-[350px]">
                <div className="divide-y divide-stone-100">
                  {filteredFoods.map((food) => (
                    <motion.div 
                      key={food.id} 
                      whileHover={{ backgroundColor: "rgba(245, 245, 244, 0.5)" }}
                      className="p-4 flex items-center justify-between transition-colors group"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-stone-900">{food.name}</h4>
                          <Dialog>
                            <DialogTrigger className="h-5 w-5 text-stone-300 hover:text-stone-900 flex items-center justify-center rounded-full hover:bg-stone-100 transition-colors">
                              <Info className="w-3 h-3" />
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle className="text-2xl font-black">{food.name}</DialogTitle>
                                <DialogDescription className="font-medium">Nutritional breakdown per {food.unit}</DialogDescription>
                              </DialogHeader>
                              <div className="grid grid-cols-2 gap-3 py-4">
                                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Calories</span>
                                  <span className="text-xl font-bold">{food.calories} kcal</span>
                                </div>
                                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                  <span className="text-[10px] font-bold text-emerald-600/50 uppercase tracking-widest block mb-1">Protein</span>
                                  <span className="text-xl font-bold text-emerald-700">{food.protein}g</span>
                                </div>
                                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                                  <span className="text-[10px] font-bold text-amber-600/50 uppercase tracking-widest block mb-1">Carbs</span>
                                  <span className="text-xl font-bold text-amber-700">{food.carbs}g</span>
                                </div>
                                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                                  <span className="text-[10px] font-bold text-rose-600/50 uppercase tracking-widest block mb-1">Fats</span>
                                  <span className="text-xl font-bold text-rose-700">{food.fats}g</span>
                                </div>
                                <div className="col-span-2 p-4 bg-stone-900 text-stone-100 rounded-2xl border border-stone-800 flex justify-between items-center">
                                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Dietary Fibre</span>
                                  <span className="text-xl font-bold">{food.fibre}g</span>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                        <p className="text-xs text-stone-500 font-medium">
                          {food.calories} kcal • {food.unit} • P: {food.protein}g, C: {food.carbs}g, F: {food.fats}g
                        </p>
                      </div>
                      <motion.div whileTap={{ scale: 0.9 }}>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => logFood(food, selectedMealType)}
                          className="rounded-full h-10 px-4 gap-2 border-stone-200 text-stone-600 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all font-bold"
                        >
                          <Plus className="w-4 h-4" /> Add
                        </Button>
                      </motion.div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}

