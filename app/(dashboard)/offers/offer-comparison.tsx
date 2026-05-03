'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Gift, TrendingUp } from 'lucide-react';
import Link from 'next/link';

interface Offer {
  id: string;
  company_name: string;
  role_title: string;
  location: string | null;
  remote_type: string | null;
  notes: string | null;
}

interface OfferDetails {
  salary: string;
  signingBonus: string;
  housingStipend: string;
  startDate: string;
}

const COL_INDEX: Record<string, number> = {
  'san francisco': 1.35,
  'sf': 1.35,
  'new york': 1.30,
  'nyc': 1.30,
  'seattle': 1.15,
  'los angeles': 1.20,
  'la': 1.20,
  'boston': 1.15,
  'chicago': 1.05,
  'austin': 0.95,
  'denver': 1.05,
  'atlanta': 0.95,
  'remote': 1.00,
  'pittsburgh': 0.85,
  'raleigh': 0.90,
  'phoenix': 0.90,
};

function getCOL(location: string | null): number {
  if (!location) return 1.0;
  const lower = location.toLowerCase();
  for (const [city, index] of Object.entries(COL_INDEX)) {
    if (lower.includes(city)) return index;
  }
  return 1.0;
}

function formatCurrency(val: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
}

function parseNum(val: string): number {
  const n = parseFloat(val.replace(/[,$]/g, ''));
  return isNaN(n) ? 0 : n;
}

export function OfferComparison({ offers }: { offers: Offer[] }) {
  const [details, setDetails] = useState<Record<string, OfferDetails>>(() => {
    const init: Record<string, OfferDetails> = {};
    for (const o of offers) {
      init[o.id] = { salary: '', signingBonus: '', housingStipend: '', startDate: '' };
    }
    return init;
  });

  function update(id: string, field: keyof OfferDetails, value: string) {
    setDetails((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  }

  if (offers.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compare Offers</h1>
          <p className="mt-1 text-sm text-gray-500">Side-by-side comparison with cost-of-living adjustment</p>
        </div>
        <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <DollarSign className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-700">No offers yet</p>
          <p className="mt-1 text-xs text-gray-400">
            When you move applications to the Offer stage, they will appear here for comparison
          </p>
          <Link href="/applications" className="mt-4 inline-block text-sm font-medium text-[#185FA5] hover:underline">
            View applications
          </Link>
        </div>
      </div>
    );
  }

  const bestAdjusted = offers.reduce<{ id: string; val: number } | null>((best, o) => {
    const d = details[o.id];
    if (!d) return best;
    const salary = parseNum(d.salary);
    if (salary === 0) return best;
    const col = getCOL(o.location);
    const adjusted = salary / col;
    if (!best || adjusted > best.val) return { id: o.id, val: adjusted };
    return best;
  }, null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Compare Offers</h1>
        <p className="mt-1 text-sm text-gray-500">
          {offers.length} offer{offers.length !== 1 ? 's' : ''} -- enter compensation details below to compare
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {offers.map((offer) => {
          const d = details[offer.id] || { salary: '', signingBonus: '', housingStipend: '', startDate: '' };
          const salary = parseNum(d.salary);
          const signing = parseNum(d.signingBonus);
          const housing = parseNum(d.housingStipend);
          const col = getCOL(offer.location);
          const adjustedSalary = salary > 0 ? salary / col : 0;
          const totalComp = salary + signing + housing;
          const isBest = bestAdjusted?.id === offer.id;

          return (
            <Card key={offer.id} className={`relative p-5 ${isBest ? 'ring-2 ring-[#185FA5]' : ''}`}>
              {isBest && (
                <div className="absolute -top-3 left-4">
                  <Badge variant="blue" className="shadow-sm">Best value</Badge>
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{offer.company_name}</h3>
                <p className="text-sm text-gray-500">{offer.role_title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {offer.location && (
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="h-3 w-3" />
                      {offer.location}
                    </span>
                  )}
                  {offer.remote_type && (
                    <Badge variant="gray">{offer.remote_type}</Badge>
                  )}
                  {col !== 1.0 && (
                    <span className="text-xs text-gray-400">COL: {col.toFixed(2)}x</span>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <Input
                  id={`salary-${offer.id}`}
                  label="Monthly salary / stipend"
                  placeholder="$8,000"
                  value={d.salary}
                  onChange={(e) => update(offer.id, 'salary', e.target.value)}
                />
                <Input
                  id={`signing-${offer.id}`}
                  label="Signing bonus"
                  placeholder="$5,000"
                  value={d.signingBonus}
                  onChange={(e) => update(offer.id, 'signingBonus', e.target.value)}
                />
                <Input
                  id={`housing-${offer.id}`}
                  label="Housing stipend"
                  placeholder="$3,000"
                  value={d.housingStipend}
                  onChange={(e) => update(offer.id, 'housingStipend', e.target.value)}
                />
                <Input
                  id={`start-${offer.id}`}
                  label="Start date"
                  type="date"
                  value={d.startDate}
                  onChange={(e) => update(offer.id, 'startDate', e.target.value)}
                />
              </div>

              {salary > 0 && (
                <div className="mt-4 space-y-2 rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <DollarSign className="h-3.5 w-3.5" />
                      Monthly salary
                    </span>
                    <span className="font-medium text-gray-900">{formatCurrency(salary)}</span>
                  </div>
                  {adjustedSalary > 0 && col !== 1.0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-gray-600">
                        <TrendingUp className="h-3.5 w-3.5" />
                        COL-adjusted
                      </span>
                      <span className="font-medium text-[#185FA5]">{formatCurrency(adjustedSalary)}</span>
                    </div>
                  )}
                  {totalComp > salary && (
                    <div className="flex items-center justify-between border-t border-gray-200 pt-2 text-sm">
                      <span className="flex items-center gap-1.5 text-gray-600">
                        <Gift className="h-3.5 w-3.5" />
                        Total comp
                      </span>
                      <span className="font-semibold text-gray-900">{formatCurrency(totalComp)}</span>
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
