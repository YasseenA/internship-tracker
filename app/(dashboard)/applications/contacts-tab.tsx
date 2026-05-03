'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Plus, Trash2, Pencil, Loader2, Mail, Link, Calendar, User,
} from 'lucide-react';
import { useToast } from '@/lib/stores/toast-store';
import type { Tables } from '@/types/supabase';

type Contact = Tables<'contacts'>;

interface ContactsTabProps {
  applicationId: string;
}

export function ContactsTab({ applicationId }: ContactsTabProps) {
  const toast = useToast();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await fetch(`/api/applications/contacts?applicationId=${applicationId}`);
      if (res.ok) {
        const { data } = await res.json();
        setContacts(data);
      }
      setLoading(false);
    }
    load();
  }, [applicationId]);

  function resetForm() {
    setName('');
    setRole('');
    setEmail('');
    setLinkedinUrl('');
    setNotes('');
    setFollowUpDate('');
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(contact: Contact) {
    setEditingId(contact.id);
    setName(contact.name ?? '');
    setRole(contact.role ?? '');
    setEmail(contact.email ?? '');
    setLinkedinUrl(contact.linkedin_url ?? '');
    setNotes(contact.notes ?? '');
    setFollowUpDate(contact.follow_up_date ?? '');
    setShowForm(true);
  }

  async function handleSave() {
    setError('');
    setSaving(true);

    const payload = {
      name: name.trim() || null,
      role: role.trim() || null,
      email: email.trim() || null,
      linkedin_url: linkedinUrl.trim() || null,
      notes: notes.trim() || null,
      follow_up_date: followUpDate || null,
    };

    let res;
    if (editingId) {
      res = await fetch('/api/applications/contacts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
    } else {
      res = await fetch('/api/applications/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, ...payload }),
      });
    }

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Failed to save');
      setSaving(false);
      return;
    }

    const reloadRes = await fetch(`/api/applications/contacts?applicationId=${applicationId}`);
    if (reloadRes.ok) {
      const { data } = await reloadRes.json();
      setContacts(data);
    }

    toast.success(editingId ? 'Contact updated' : 'Contact added');
    resetForm();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/applications/contacts?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setContacts(contacts.filter((c) => c.id !== id));
      toast.success('Contact deleted');
    }
  }

  function isFollowUpSoon(date: string | null): boolean {
    if (!date) return false;
    const diff = Math.ceil((new Date(date + 'T00:00:00').getTime() - Date.now()) / 86400000);
    return diff >= 0 && diff <= 3;
  }

  function isFollowUpPast(date: string | null): boolean {
    if (!date) return false;
    return new Date(date + 'T00:00:00').getTime() < Date.now();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">Contacts</p>
        <Button
          size="sm"
          variant={showForm ? 'outline' : 'primary'}
          onClick={() => { if (showForm) resetForm(); else setShowForm(true); }}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          {showForm ? 'Cancel' : 'Add Contact'}
        </Button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {showForm && (
        <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="contactName"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Smith"
            />
            <Input
              id="contactRole"
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Recruiter"
            />
          </div>
          <Input
            id="contactEmail"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@company.com"
          />
          <Input
            id="contactLinkedin"
            label="LinkedIn URL"
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            placeholder="https://linkedin.com/in/..."
          />
          <Input
            id="followUpDate"
            label="Follow-up reminder date"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
          />
          <Textarea
            id="contactNotes"
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How you met, conversation topics..."
            rows={2}
          />
          <Button size="sm" onClick={handleSave} loading={saving}>
            {editingId ? 'Update Contact' : 'Save Contact'}
          </Button>
        </div>
      )}

      {contacts.length === 0 && !showForm && (
        <div className="rounded-lg border border-dashed border-gray-300 py-8 text-center">
          <p className="text-sm text-gray-500">No contacts logged yet</p>
          <p className="mt-1 text-xs text-gray-400">Add recruiters and interviewers to keep track</p>
        </div>
      )}

      {contacts.length > 0 && (
        <div className="space-y-2">
          {contacts.map((contact) => (
            <div key={contact.id} className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <p className="text-sm font-medium text-gray-900">
                      {contact.name || 'Unnamed contact'}
                    </p>
                    {contact.role && (
                      <Badge variant="blue">{contact.role}</Badge>
                    )}
                  </div>

                  <div className="mt-2 space-y-1">
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600"
                      >
                        <Mail className="h-3 w-3" />
                        {contact.email}
                      </a>
                    )}
                    {contact.linkedin_url && (
                      <a
                        href={contact.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600"
                      >
                        <Link className="h-3 w-3" />
                        LinkedIn profile
                      </a>
                    )}
                    {contact.follow_up_date && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        <span className={`text-xs ${
                          isFollowUpPast(contact.follow_up_date)
                            ? 'font-medium text-red-600'
                            : isFollowUpSoon(contact.follow_up_date)
                            ? 'font-medium text-amber-600'
                            : 'text-gray-500'
                        }`}>
                          Follow up: {new Date(contact.follow_up_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {isFollowUpPast(contact.follow_up_date) && ' (overdue)'}
                        </span>
                      </div>
                    )}
                  </div>

                  {contact.notes && (
                    <p className="mt-2 text-xs text-gray-500">{contact.notes}</p>
                  )}
                </div>

                <div className="ml-2 flex gap-1">
                  <button
                    onClick={() => startEdit(contact)}
                    aria-label={`Edit ${contact.name || 'contact'}`}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(contact.id)}
                    aria-label={`Delete ${contact.name || 'contact'}`}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
