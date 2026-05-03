'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/lib/stores/toast-store';

interface Preferences {
  industries: string[];
  locations: string[];
  role_types: string[];
  remote_preference: string;
  deadline_reminders: boolean;
  weekly_digest: boolean;
  reminder_lead_days: number[];
}

const DEFAULT_PREFS: Preferences = {
  industries: [],
  locations: [],
  role_types: [],
  remote_preference: '',
  deadline_reminders: true,
  weekly_digest: false,
  reminder_lead_days: [3, 7],
};

const LEAD_DAY_OPTIONS = [1, 3, 7, 14];

export function SettingsForm() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [gpa, setGpa] = useState('');
  const [major, setMajor] = useState('');

  const [industries, setIndustries] = useState('');
  const [locations, setLocations] = useState('');
  const [roleTypes, setRoleTypes] = useState('');
  const [remotePref, setRemotePref] = useState('');

  const [deadlineReminders, setDeadlineReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [reminderLeadDays, setReminderLeadDays] = useState<number[]>([3, 7]);

  const [accountEmail, setAccountEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [emailSaving, setEmailSaving] = useState(false);
  const [emailMessage, setEmailMessage] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const { data } = await res.json();
        const p = data.profile;
        if (p) {
          setFullName(p.full_name ?? '');
          setUniversity(p.university ?? '');
          setGraduationYear(p.graduation_year?.toString() ?? '');
          setGpa(p.gpa?.toString() ?? '');
          setMajor(p.major ?? '');

          const prefs: Preferences = { ...DEFAULT_PREFS, ...(p.preferences ?? {}) };
          setIndustries(prefs.industries.join(', '));
          setLocations(prefs.locations.join(', '));
          setRoleTypes(prefs.role_types.join(', '));
          setRemotePref(prefs.remote_preference);
          setDeadlineReminders(prefs.deadline_reminders);
          setWeeklyDigest(prefs.weekly_digest);
          setReminderLeadDays(prefs.reminder_lead_days);
        }
        setAccountEmail(data.email ?? '');
        setNewEmail(data.email ?? '');
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const preferences: Preferences = {
      industries: industries.split(',').map((s) => s.trim()).filter(Boolean),
      locations: locations.split(',').map((s) => s.trim()).filter(Boolean),
      role_types: roleTypes.split(',').map((s) => s.trim()).filter(Boolean),
      remote_preference: remotePref,
      deadline_reminders: deadlineReminders,
      weekly_digest: weeklyDigest,
      reminder_lead_days: reminderLeadDays,
    };

    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: fullName.trim() || null,
        university: university.trim() || null,
        graduation_year: graduationYear ? parseInt(graduationYear, 10) : null,
        gpa: gpa ? parseFloat(gpa) : null,
        major: major.trim() || null,
        preferences,
      }),
    });

    if (res.ok) {
      toast.success('Settings saved');
      router.refresh();
    } else {
      const body = await res.json();
      setError(body.error ?? 'Failed to save');
    }
    setSaving(false);
  }

  async function handleEmailChange() {
    setEmailMessage('');
    setEmailSaving(true);

    const res = await fetch('/api/settings/account', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newEmail.trim() }),
    });

    if (res.ok) {
      setEmailMessage('Confirmation email sent to your new address');
      setAccountEmail(newEmail.trim());
    } else {
      const body = await res.json();
      setEmailMessage(body.error ?? 'Failed to update email');
    }
    setEmailSaving(false);
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    const res = await fetch('/api/settings/account', { method: 'DELETE' });
    if (res.ok) {
      window.location.href = '/login';
    } else {
      setDeleting(false);
      setDeleteConfirm(false);
    }
  }

  function toggleLeadDay(day: number) {
    setReminderLeadDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSaveProfile} className="space-y-8">
      {/* Profile */}
      <section>
        <h2 className="text-base font-semibold text-gray-900">Profile</h2>
        <p className="mt-1 text-sm text-gray-500">Your academic information.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input id="fullName" label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Yasseen Ahmed" />
          <Input id="university" label="University" value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="University of Washington" />
          <Input id="graduationYear" label="Graduation year" type="number" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} placeholder="2028" />
          <Input id="gpa" label="GPA" type="number" step="0.01" min="0" max="4" value={gpa} onChange={(e) => setGpa(e.target.value)} placeholder="3.85" />
          <Input id="major" label="Major" value={major} onChange={(e) => setMajor(e.target.value)} placeholder="Computer Science" className="sm:col-span-2" />
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* Preferences */}
      <section>
        <h2 className="text-base font-semibold text-gray-900">Preferences</h2>
        <p className="mt-1 text-sm text-gray-500">Used to seed your recommendation feed.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input id="industries" label="Industries (comma-separated)" value={industries} onChange={(e) => setIndustries(e.target.value)} placeholder="Tech, Finance, Healthcare" />
          <Input id="locations" label="Preferred locations" value={locations} onChange={(e) => setLocations(e.target.value)} placeholder="Seattle, San Francisco, Remote" />
          <Input id="roleTypes" label="Role types" value={roleTypes} onChange={(e) => setRoleTypes(e.target.value)} placeholder="SWE Intern, PM Intern, Data Science" />
          <Select id="remotePref" label="Remote preference" value={remotePref} onChange={(e) => setRemotePref(e.target.value)}>
            <option value="">No preference</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </Select>
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* Notifications */}
      <section>
        <h2 className="text-base font-semibold text-gray-900">Notifications</h2>
        <p className="mt-1 text-sm text-gray-500">Control what emails you receive.</p>
        <div className="mt-4 space-y-4">
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={deadlineReminders} onChange={(e) => setDeadlineReminders(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            <span className="text-sm text-gray-700">Deadline reminder emails</span>
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={weeklyDigest} onChange={(e) => setWeeklyDigest(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            <span className="text-sm text-gray-700">Weekly digest email</span>
          </label>
          <div>
            <p className="text-sm font-medium text-gray-700">Reminder lead time</p>
            <p className="mt-0.5 text-xs text-gray-400">How many days before a deadline to send reminders</p>
            <div className="mt-2 flex gap-2">
              {LEAD_DAY_OPTIONS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleLeadDay(day)}
                  className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                    reminderLeadDays.includes(day)
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {day}d
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" loading={saving}>Save settings</Button>

      <hr className="border-gray-200" />

      {/* Account */}
      <section>
        <h2 className="text-base font-semibold text-gray-900">Account</h2>
        <div className="mt-4 space-y-4">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Input id="accountEmail" label="Email address" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={emailSaving}
              disabled={newEmail.trim() === accountEmail}
              onClick={handleEmailChange}
            >
              Update
            </Button>
          </div>
          {emailMessage && <p className="text-sm text-gray-600">{emailMessage}</p>}

          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <h3 className="text-sm font-medium text-red-800">Danger zone</h3>
            <p className="mt-1 text-xs text-red-600">Permanently delete your account and all associated data.</p>
            {deleteConfirm ? (
              <div className="mt-3 flex items-center gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => setDeleteConfirm(false)}>Cancel</Button>
                <Button type="button" size="sm" loading={deleting} onClick={handleDeleteAccount} className="bg-red-600 text-white hover:bg-red-700">Confirm delete</Button>
              </div>
            ) : (
              <Button type="button" size="sm" variant="outline" className="mt-3 border-red-300 text-red-700 hover:bg-red-100" onClick={() => setDeleteConfirm(true)}>
                Delete account
              </Button>
            )}
          </div>
        </div>
      </section>
    </form>
  );
}
