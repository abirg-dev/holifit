'use client';

/**
 * A utility to handle mock data persistence using localStorage
 */

export const getDailyLog = (userId: string, date: string) => {
  if (typeof window === 'undefined') return null;
  const allLogs = JSON.parse(localStorage.getItem('mock_daily_logs') || '{}');
  const logId = `${userId}_${date}`;
  
  if (allLogs[logId]) return allLogs[logId];
  
  // Initialize if not found
  const initialLog = {
    userId,
    date,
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
  
  allLogs[logId] = initialLog;
  localStorage.setItem('mock_daily_logs', JSON.stringify(allLogs));
  return initialLog;
};

export const updateDailyLog = (userId: string, date: string, data: any) => {
  if (typeof window === 'undefined') return;
  const allLogs = JSON.parse(localStorage.getItem('mock_daily_logs') || '{}');
  const logId = `${userId}_${date}`;
  
  allLogs[logId] = { ...allLogs[logId], ...data };
  localStorage.setItem('mock_daily_logs', JSON.stringify(allLogs));
  
  // Trigger a storage event to sync other components
  window.dispatchEvent(new Event('storage_updated'));
};

export const updateProfile = (profile: any) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mock_profile', JSON.stringify(profile));
  window.dispatchEvent(new Event('storage_updated'));
};
