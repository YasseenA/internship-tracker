'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, X } from 'lucide-react';

export function QuickAddButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('Not authenticated');
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from('applications').insert({
      user_id: user.id,
      company_name: company.trim(),
      role_title: role.trim(),
      status: 'bookmarked',
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setCompany('');
    setRole('');
    setOpen(false);
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="relative">
      <Button onClick={() => setOpen(!open)} size="sm">
        <Plus className="mr-1.5 h-4 w-4" />
        Add Application
      </Button>

      {open && (
        <div ref={panelRef} className="absolute right-0 top-full z-50 mt-2">
          <Card className="w-80 p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900">Quick Add</p>
              <button
                onClick={() => setOpen(false)}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                id="qa-company"
                placeholder="Company name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
              <Input
                id="qa-role"
                placeholder="Role title"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <Button type="submit" loading={loading} className="w-full" size="sm">
                Save
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
