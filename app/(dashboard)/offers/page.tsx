import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { OfferComparison } from './offer-comparison';

export const metadata: Metadata = { title: 'Compare Offers' };

export default async function OffersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: offers } = await supabase
    .from('applications')
    .select('id, company_name, role_title, location, remote_type, notes')
    .eq('user_id', user.id)
    .eq('status', 'offer')
    .order('updated_at', { ascending: false });

  return <OfferComparison offers={offers ?? []} />;
}
