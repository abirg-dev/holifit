'use client';

import { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LayoutDashboard, Utensils, Droplets, Dumbbell, User, LogOut } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ShellProps {
  children: ReactNode;
}

export default function Shell({ children }: ShellProps) {
  const { user, profile, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Food', href: '/food', icon: Utensils },
    { name: 'Workout', href: '/workout', icon: Dumbbell },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  if (loading) return null;
  if (!user) {
    router.push('/');
    return null;
  }

  // Ensure onboarding is complete for protected routes
  if (profile && !profile.onboardingComplete && pathname !== '/onboarding') {
    router.push('/onboarding');
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-20 md:pb-0 md:pl-64">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed inset-y-0 left-0 w-64 bg-white border-r border-stone-200 p-6 z-30">
        <div className="text-2xl font-bold tracking-tighter mb-10 flex items-center gap-2">
          <div className="w-8 h-8 bg-stone-900 rounded-lg" />
          HoliFit.
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                pathname === item.href 
                  ? "bg-stone-900 text-white shadow-lg shadow-stone-200" 
                  : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-stone-100">
          <Button 
            variant="ghost" 
            onClick={logout}
            className="w-full justify-start text-stone-500 hover:text-red-600 hover:bg-red-50 gap-3 px-4 py-3 rounded-xl"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 px-6 py-3 flex justify-between items-center z-50">
        {navItems.map((item) => (
          <Link 
            key={item.href} 
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              pathname === item.href ? "text-stone-900" : "text-stone-400"
            )}
          >
            <item.icon className={cn("w-6 h-6", pathname === item.href && "fill-stone-900/10")} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* Main Content */}
      <main className="p-6 md:p-12 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
