import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, CalendarSync, Trash2, Check, Sparkles } from 'lucide-react';
import type { UserProfile } from '../types/task';

interface SettingsSectionProps {
  profile: UserProfile;
  lastActiveDate: string;
  onUpdateProfile: (profile: UserProfile) => void;
  onSimulateNextDay: () => void;
  onClearAllTasks: () => void;
}

const AVATAR_GRADIENTS = [
  'from-blue-600 to-sky-400',
  'from-indigo-600 to-blue-400',
  'from-sky-500 to-cyan-400',
  'from-blue-700 to-indigo-500',
];

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  profile,
  lastActiveDate,
  onUpdateProfile,
  onSimulateNextDay,
  onClearAllTasks,
}) => {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [saved, setSaved] = useState(false);

  const computeInitials = (fullName: string): string => {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DF';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'User';
    const cleanRole = role.trim() || 'Daily Focus';
    onUpdateProfile({
      name: cleanName,
      role: cleanRole,
      avatarColor,
      avatarInitials: computeInitials(cleanName),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Profile Settings */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Profile &amp; Personalization
            </h3>
            <p className="text-xs text-slate-500">
              Customize your dashboard greeting and avatar
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-blue-200/80 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Focus Tagline
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-blue-200/80 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Avatar Accent
            </label>
            <div className="flex items-center gap-3">
              {AVATAR_GRADIENTS.map((grad) => (
                <button
                  key={grad}
                  type="button"
                  onClick={() => setAvatarColor(grad)}
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-transform ${
                    avatarColor === grad
                      ? 'ring-2 ring-blue-600 ring-offset-2 scale-105'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {computeInitials(name)}
                </button>
              ))}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold btn-glow-blue cursor-pointer"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" />
                Saved!
              </>
            ) : (
              'Save Profile'
            )}
          </motion.button>
        </form>
      </section>

      {/* Daily Reset & Storage Controls */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <CalendarSync className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Automatic Daily Reset
            </h3>
            <p className="text-xs text-slate-500">
              Active local calendar date:{' '}
              <span className="font-semibold text-blue-700">
                {lastActiveDate}
              </span>
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/70 text-xs text-slate-700 leading-relaxed space-y-1">
          <p className="font-semibold text-blue-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            How Daily Reset Works
          </p>
          <p>
            Every time you open DayFlow on a new local calendar date, previous
            one-time tasks are automatically cleared while all active Regular
            Tasks are regenerated fresh as pending. Refreshing on the same day
            preserves everything without duplicates.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onSimulateNextDay}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            <CalendarSync className="w-4 h-4" />
            Simulate New Day Reset
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClearAllTasks}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Today&apos;s Tasks
          </motion.button>
        </div>
      </section>
    </div>
  );
};
