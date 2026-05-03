import type { Metadata } from 'next';
import { SettingsForm } from './settings-form';

export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
      <p className="mt-1 text-sm text-gray-500">Manage your profile, preferences, and account.</p>
      <div className="mt-6">
        <SettingsForm />
      </div>
    </div>
  );
}
