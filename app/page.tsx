'use client';

import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { Utensils, Droplets, Target, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LandingPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (profile?.onboardingComplete) {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    }
  }, [user, profile, loading, router]);

  if (loading) return null;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-stone-900 text-stone-50">
        <div className="absolute inset-0 opacity-40">
          <Image
            src="https://picsum.photos/seed/health-india/1920/1080"
            alt="Healthy Indian Meal"
            fill
            className="object-cover"
            priority
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-6xl md:text-8xl font-bold tracking-tighter mb-6"
          >
            HoliFit.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl font-light text-stone-300 mb-8 max-w-2xl mx-auto"
          >
            Holistic fitness tracking tailored for the Indian lifestyle. Log meals, track water, and conquer your goals.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button 
              size="lg" 
              onClick={() => router.push('/register')}
              className="bg-stone-50 text-stone-900 hover:bg-stone-200 px-8 py-6 text-lg rounded-full"
            >
              Start Your Journey
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => router.push('/login')}
              className="border-stone-500 text-stone-50 hover:bg-stone-800 px-8 py-6 text-lg rounded-full"
            >
              Sign In
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mb-6 border border-stone-200">
              <Utensils className="w-8 h-8 text-stone-900" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Indian Food Library</h3>
            <p className="text-stone-600">From Parathas to Paneer Tikka. Log traditional Indian meals with ease and precision.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mb-6 border border-stone-200">
              <Droplets className="w-8 h-8 text-stone-900" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Smart Hydration</h3>
            <p className="text-stone-600">Personalized water targets based on your weight and activity level.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mb-6 border border-stone-200">
              <Target className="w-8 h-8 text-stone-900" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Dynamic Goals</h3>
            <p className="text-stone-600">Calories and macros calculated using the gold-standard Mifflin-St Jeor formula.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-12 px-4 border-t border-stone-200 text-center text-stone-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-4">
          <ShieldCheck className="w-4 h-4" />
          <span>Secure data storage powered by Vercel Postgres</span>
        </div>
        <p>© 2024 HoliFit. Built for Bharat.</p>
      </footer>
    </div>
  );
}
