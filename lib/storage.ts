'use client';

/**
 * A utility to handle data persistence using Vercel Postgres via API routes
 */

export const getDailyLog = async (userId: string, date: string) => {
  try {
    const response = await fetch(`/api/daily-logs?userId=${userId}&date=${date}`);
    if (!response.ok) throw new Error('Failed to fetch daily log');
    const { data } = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting daily log:', error);
    return null;
  }
};

export const updateDailyLog = async (userId: string, date: string, data: any) => {
  try {
    // We first get the current log to merge data correctly on the client side if needed,
    // but the API handles partial updates by nature of JSONB merge if we designed it that way.
    // Here we'll merge and send the full data object for simplicity.
    const currentLog = await getDailyLog(userId, date);
    const updatedData = { ...currentLog, ...data };

    const response = await fetch('/api/daily-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, date, data: updatedData }),
    });

    if (!response.ok) throw new Error('Failed to update daily log');
    
    // Trigger a storage event to sync other components
    window.dispatchEvent(new Event('storage_updated'));
    return await response.json();
  } catch (error) {
    console.error('Error updating daily log:', error);
  }
};

export const updateProfile = async (profile: any) => {
  try {
    const response = await fetch('/api/user/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });

    if (!response.ok) throw new Error('Failed to update profile');
    
    window.dispatchEvent(new Event('storage_updated'));
    return await response.json();
  } catch (error) {
    console.error('Error updating profile:', error);
  }
};

export const getProfile = async (uid: string) => {
  try {
    const response = await fetch(`/api/user/profile?uid=${uid}`);
    if (!response.ok) throw new Error('Failed to fetch profile');
    const { profile } = await response.json();
    return profile;
  } catch (error) {
    console.error('Error getting profile:', error);
    return null;
  }
};
