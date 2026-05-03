'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ApplicationPanel } from './application-panel';
import { KanbanBoard } from './kanban-board';
import { Plus, Trash2, Pencil, LayoutList, Columns3, Search, X } from 'lucide-react';
import { useToast } from '@/lib/stores/toast-store';
import type { Tables } from '@/types/supabase';

type Application = Tables<'applications'>;

const STATUS_CONFIG: Record<Application['status'], { label: string; variant: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'gray' | 'default' }> = {
  bookmarked: { label: 'Bookmarked', variant: 'gray' },
  applied: { label: 'Applied', variant: 'blue' },
  online_assessment: { label: 'OA', variant: 'purple' },
  phone_screen: { label: 'Phone Screen', variant: 'amber' },
  interview: { label: 'Interview', variant: 'amber' },
  offer: { label: 'Offer', variant: 'green' },
  rejected: { label: 'Rejected', variant: 'red' },
  withdrawn: { label: 'Withdrawn', variant: 'gray' },
};

const ALL_STATUSES = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ApplicationsTable({ applications }: { applications: Application[] }) {
  const router = useRouter();
  const toast = useToast();
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [panelOpen, setPanelOpen] = useState(false);
  const [selected, setSelected] = useState<Application | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deadlineFrom, setDeadlineFrom] = useState('');
  const [deadlineTo, setDeadlineTo] = useState('');

  const hasFilters = search || statusFilter || deadlineFrom || deadlineTo;

  const filtered = useMemo(() => {
    let result = applications;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.company_name.toLowerCase().includes(q) ||
          a.role_title.toLowerCase().includes(q)
      );
    }
    if (statusFilter) {
      result = result.filter((a) => a.status === statusFilter);
    }
    if (deadlineFrom) {
      result = result.filter((a) => a.deadline && a.deadline >= deadlineFrom);
    }
    if (deadlineTo) {
      result = result.filter((a) => a.deadline && a.deadline <= deadlineTo);
    }
    return result;
  }, [applications, search, statusFilter, deadlineFrom, deadlineTo]);

  function handleAdd() {
    setSelected(null);
    setPanelOpen(true);
  }

  function handleEdit(app: Application) {
    setSelected(app);
    setPanelOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this application?')) return;
    setDeleting(id);
    const supabase = createClient();
    await supabase.from('applications').delete().eq('id', id);
    setDeleting(null);
    toast.success('Application deleted');
    router.refresh();
  }

  function clearFilters() {
    setSearch('');
    setStatusFilter('');
    setDeadlineFrom('');
    setDeadlineTo('');
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
            <p className="mt-1 text-sm text-gray-500">
              {filtered.length} of {applications.length} application{applications.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-gray-200 bg-white p-0.5">
              <button
                onClick={() => setView('list')}
                aria-label="List view"
                aria-pressed={view === 'list'}
                className={`rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                  view === 'list'
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('kanban')}
                aria-label="Kanban view"
                aria-pressed={view === 'kanban'}
                className={`rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                  view === 'kanban'
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Columns3 className="h-4 w-4" />
              </button>
            </div>
            <Button onClick={handleAdd} size="sm">
              <Plus className="mr-1.5 h-4 w-4" />
              New Application
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or role..."
              aria-label="Search applications"
              className="h-9 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          >
            <option value="">All statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <div className="hidden items-center gap-1.5 text-sm text-gray-500 sm:flex">
            <span>Deadline</span>
            <input
              type="date"
              value={deadlineFrom}
              onChange={(e) => setDeadlineFrom(e.target.value)}
              aria-label="Deadline from date"
              className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            />
            <span aria-hidden="true">-</span>
            <input
              type="date"
              value={deadlineTo}
              onChange={(e) => setDeadlineTo(e.target.value)}
              aria-label="Deadline to date"
              className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            />
          </div>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex h-9 items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        {view === 'kanban' ? (
          <KanbanBoard applications={filtered} onEdit={handleEdit} />
        ) : applications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center">
            <p className="text-sm text-gray-500">No applications yet</p>
            <Button onClick={handleAdd} variant="outline" size="sm" className="mt-3">
              <Plus className="mr-1.5 h-4 w-4" />
              Add your first application
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-600">Company</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Role</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="hidden px-4 py-3 font-medium text-gray-600 md:table-cell">Applied</th>
                  <th className="hidden px-4 py-3 font-medium text-gray-600 md:table-cell">Deadline</th>
                  <th className="px-4 py-3 font-medium text-gray-600">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((app) => {
                  const statusCfg = STATUS_CONFIG[app.status];
                  return (
                    <tr
                      key={app.id}
                      className="cursor-pointer transition-colors hover:bg-gray-50"
                      onClick={() => handleEdit(app)}
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{app.company_name}</p>
                        {app.location && (
                          <p className="text-xs text-gray-500">{app.location}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{app.role_title}</td>
                      <td className="px-4 py-3">
                        <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                      </td>
                      <td className="hidden px-4 py-3 text-gray-500 md:table-cell">
                        {formatDate(app.date_applied)}
                      </td>
                      <td className="hidden px-4 py-3 text-gray-500 md:table-cell">
                        {formatDate(app.deadline)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleEdit(app)}
                            aria-label={`Edit ${app.company_name}`}
                            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(app.id)}
                            disabled={deleting === app.id}
                            aria-label={`Delete ${app.company_name}`}
                            className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && applications.length > 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                      No applications match your filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ApplicationPanel
        application={selected}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
      />
    </>
  );
}
