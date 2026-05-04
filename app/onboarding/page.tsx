'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateDailyTarget, calculateWaterTarget, Gender, ActivityLevel, Objective } from "@/lib/calculations";
import { updateProfile } from "@/lib/storage";
import { ChevronRight, ChevronLeft, Check } from "lucide-react";
import { toast } from "sonner";

export default function OnboardingPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    age: 25,
    gender: 'male' as Gender,
    weight: 70,
    height: 170,
    activityLevel: 'moderate' as ActivityLevel,
    objective: 'maintain' as Objective,
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
    if (!loading && profile?.onboardingComplete) {
      router.push('/dashboard');
    }
  }, [user, profile, loading, router]);

  if (loading || !user) return null;

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    try {
      const dailyCalories = calculateDailyTarget(
        formData.weight,
        formData.height,
        formData.age,
        formData.gender,
        formData.activityLevel,
        formData.objective
      );

      const dailyWater = calculateWaterTarget(formData.weight);

      await updateProfile({
        uid: user.uid,
        email: user.email,
        name: user.displayName,
        onboardingComplete: true,
        stats: {
          age: formData.age,
          gender: formData.gender,
          weight: formData.weight,
          height: formData.height,
          activityLevel: formData.activityLevel,
        },
        goals: {
          objective: formData.objective,
          dailyCalories,
          dailyWater,
        },
        updatedAt: new Date().toISOString(),
      });

      toast.success("Welcome to HoliFit!");
      router.push('/dashboard');
    } catch (error) {
      console.error("Onboarding error:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const updateData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg border-stone-200 shadow-xl overflow-hidden">
        <div className="h-1.5 w-full bg-stone-100">
          <motion.div 
            className="h-full bg-stone-900" 
            initial={{ width: 0 }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
        
        <CardHeader className="pt-8 text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">Step {step} of {totalSteps}</CardTitle>
          <CardDescription>Tell us about yourself to personalize your plan.</CardDescription>
        </CardHeader>

        <CardContent className="min-h-[300px] flex flex-col justify-center py-12">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                <div className="space-y-2">
                  <Label>How old are you?</Label>
                  <Input 
                    type="number" 
                    value={formData.age} 
                    onChange={(e) => updateData('age', parseInt(e.target.value))} 
                    className="text-lg py-6"
                  />
                </div>
                <div className="space-y-3">
                  <Label>Gender</Label>
                  <RadioGroup value={formData.gender} onValueChange={(val) => updateData('gender', val)} className="flex gap-4">
                    <div className="flex items-center space-x-2 border border-stone-200 p-4 rounded-xl flex-1 cursor-pointer hover:bg-stone-50 transition-colors">
                      <RadioGroupItem value="male" id="male" />
                      <Label htmlFor="male" className="cursor-pointer">Male</Label>
                    </div>
                    <div className="flex items-center space-x-2 border border-stone-200 p-4 rounded-xl flex-1 cursor-pointer hover:bg-stone-50 transition-colors">
                      <RadioGroupItem value="female" id="female" />
                      <Label htmlFor="female" className="cursor-pointer">Female</Label>
                    </div>
                  </RadioGroup>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input 
                    type="number" 
                    value={formData.weight} 
                    onChange={(e) => updateData('weight', parseFloat(e.target.value))} 
                    className="text-lg py-6"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input 
                    type="number" 
                    value={formData.height} 
                    onChange={(e) => updateData('height', parseFloat(e.target.value))} 
                    className="text-lg py-6"
                  />
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                <Label>Your typical activity level</Label>
                <RadioGroup value={formData.activityLevel} onValueChange={(val) => updateData('activityLevel', val)} className="grid gap-3">
                  {['sedentary', 'light', 'moderate', 'active', 'veryActive'].map((level) => (
                    <div key={level} className="flex items-center space-x-3 border border-stone-200 p-4 rounded-xl cursor-pointer hover:bg-stone-50 transition-colors">
                      <RadioGroupItem value={level} id={level} />
                      <Label htmlFor={level} className="capitalize cursor-pointer font-medium">{level.replace(/([A-Z])/g, ' $1')}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                <Label>Your fitness objective</Label>
                <RadioGroup value={formData.objective} onValueChange={(val) => updateData('objective', val)} className="grid gap-3">
                  {['lose', 'gain', 'maintain', 'recomposition'].map((obj) => (
                    <div key={obj} className="flex items-center space-x-3 border border-stone-200 p-4 rounded-xl cursor-pointer hover:bg-stone-50 transition-colors">
                      <RadioGroupItem value={obj} id={obj} />
                      <Label htmlFor={obj} className="capitalize cursor-pointer font-medium">{obj}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>

        <CardFooter className="flex justify-between border-t border-stone-100 pt-6 pb-8">
          <Button variant="ghost" onClick={prevStep} disabled={step === 1} className="flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
          {step < totalSteps ? (
            <Button onClick={nextStep} className="bg-stone-900 text-stone-50 rounded-full px-6 py-4 flex items-center gap-2">
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-6 py-4 flex items-center gap-2">
              Complete <Check className="w-4 h-4" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
