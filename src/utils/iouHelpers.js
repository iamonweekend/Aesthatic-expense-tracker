import { formatDateGroupHeader, getLocalDateKey } from './formatters.js';

export function roundCurrency(value) {
  const num = Number(value) || 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function toLocalDateInput(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return toLocalDateInput(new Date());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toLocalTimeInput(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return toLocalTimeInput(new Date());
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function combineLocalDateAndTime(dateStr, timeStr = '12:00') {
  const [y, m, d] = (dateStr || toLocalDateInput()).split('-').map(Number);
  const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0).toISOString();
}

export function getInitials(name = '') {
  const cleaned = String(name).trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_TONES = [
  'bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/30',
  'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
  'bg-[#BF5AF2]/15 text-[#BF5AF2] border-[#BF5AF2]/30',
  'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30',
  'bg-[#5E5CE6]/15 text-[#5E5CE6] border-[#5E5CE6]/30',
  'bg-[#FF375F]/15 text-[#FF375F] border-[#FF375F]/30',
];

export function getAvatarTone(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function computePersonBalanceSummary(person, allRecords = []) {
  const personId = person?.id;
  const records = allRecords.filter((r) => r.personId === personId);

  let totalLent = 0;
  let totalBorrowed = 0;
  let totalRepaidReceived = 0;
  let totalRepaidMade = 0;
  let lastActivityAt = person?.createdAt || null;

  for (const r of records) {
    const amt = Math.abs(Number(r.amount) || 0);
    if (r.kind === 'lend') {
      totalLent = roundCurrency(totalLent + amt);
    } else if (r.kind === 'borrow') {
      totalBorrowed = roundCurrency(totalBorrowed + amt);
    } else if (r.kind === 'repayment_received') {
      totalRepaidReceived = roundCurrency(totalRepaidReceived + amt);
    } else if (r.kind === 'repayment_made') {
      totalRepaidMade = roundCurrency(totalRepaidMade + amt);
    }

    if (r.date && (!lastActivityAt || new Date(r.date) > new Date(lastActivityAt))) {
      lastActivityAt = r.date;
    }
  }

  const outstandingLent = Math.max(0, roundCurrency(totalLent - totalRepaidReceived));
  const outstandingBorrowed = Math.max(0, roundCurrency(totalBorrowed - totalRepaidMade));
  const totalRepaid = roundCurrency(totalRepaidReceived + totalRepaidMade);
  const netOutstanding = roundCurrency(outstandingLent - outstandingBorrowed);
  const outstandingAbsolute = roundCurrency(outstandingLent + outstandingBorrowed);
  const hasActivity = totalLent > 0 || totalBorrowed > 0 || totalRepaid > 0;
  const isZeroBalance = outstandingLent === 0 && outstandingBorrowed === 0;
  const status = outstandingAbsolute > 0 ? 'Pending' : 'Settled';
  const canMarkSettled = hasActivity && isZeroBalance && !person?.settled;

  // Direction hint for person card label
  let direction = 'none';
  if (outstandingLent > 0 && outstandingBorrowed > 0) direction = 'mixed';
  else if (outstandingLent > 0) direction = 'they_owe_me';
  else if (outstandingBorrowed > 0) direction = 'i_owe_them';
  else if (totalLent > 0 && totalBorrowed === 0) direction = 'lent_settled';
  else if (totalBorrowed > 0 && totalLent === 0) direction = 'borrowed_settled';

  return {
    recordCount: records.length,
    totalLent,
    totalBorrowed,
    totalRepaidReceived,
    totalRepaidMade,
    totalRepaid,
    outstandingLent,
    outstandingBorrowed,
    netOutstanding,
    outstandingAbsolute,
    hasActivity,
    isZeroBalance,
    status,
    isSettledExplicit: Boolean(person?.settled) && isZeroBalance,
    canMarkSettled,
    direction,
    lastActivityAt,
  };
}

export function computeGlobalIOUMetrics(people = [], iouRecords = []) {
  let totalLent = 0;
  let totalBorrowed = 0;
  let totalRepaymentsReceived = 0;
  let totalRepaymentsMade = 0;
  let outstandingReceivables = 0;
  let outstandingPayables = 0;

  for (const person of people) {
    const s = computePersonBalanceSummary(person, iouRecords);
    totalLent = roundCurrency(totalLent + s.totalLent);
    totalBorrowed = roundCurrency(totalBorrowed + s.totalBorrowed);
    totalRepaymentsReceived = roundCurrency(totalRepaymentsReceived + s.totalRepaidReceived);
    totalRepaymentsMade = roundCurrency(totalRepaymentsMade + s.totalRepaidMade);
    outstandingReceivables = roundCurrency(outstandingReceivables + s.outstandingLent);
    outstandingPayables = roundCurrency(outstandingPayables + s.outstandingBorrowed);
  }

  const netOutstanding = roundCurrency(outstandingReceivables - outstandingPayables);
  const iouCashImpact = roundCurrency(
    totalBorrowed + totalRepaymentsReceived - (totalLent + totalRepaymentsMade)
  );

  return {
    totalLent,
    totalBorrowed,
    totalRepaymentsReceived,
    totalRepaymentsMade,
    totalRepaid: roundCurrency(totalRepaymentsReceived + totalRepaymentsMade),
    outstandingReceivables,
    outstandingPayables,
    netOutstanding,
    iouCashImpact,
  };
}

export function computePeriodIOUCashDelta(iouRecords = []) {
  let delta = 0;
  for (const r of iouRecords) {
    const amt = Math.abs(Number(r.amount) || 0);
    if (r.kind === 'borrow' || r.kind === 'repayment_received') {
      delta = roundCurrency(delta + amt);
    } else if (r.kind === 'lend' || r.kind === 'repayment_made') {
      delta = roundCurrency(delta - amt);
    }
  }
  return delta;
}

export function allocateRecordRepaymentStatuses(personRecords = []) {
  const statusMap = new Map();

  const allocateSide = (principalKind, repaymentKind) => {
    const principals = personRecords
      .filter((r) => r.kind === principalKind)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let pool = personRecords
      .filter((r) => r.kind === repaymentKind)
      .reduce((acc, r) => roundCurrency(acc + Math.abs(Number(r.amount) || 0)), 0);

    for (const rec of principals) {
      const amt = Math.abs(Number(rec.amount) || 0);
      const covered = Math.min(amt, pool);
      pool = roundCurrency(pool - covered);
      const remaining = roundCurrency(amt - covered);

      if (remaining <= 0) {
        statusMap.set(rec.id, {
          key: 'settled',
          label: 'Settled',
          coveredAmount: amt,
          remainingAmount: 0,
        });
      } else if (covered > 0) {
        statusMap.set(rec.id, {
          key: 'partial',
          label: 'Partial',
          coveredAmount: covered,
          remainingAmount: remaining,
        });
      } else {
        statusMap.set(rec.id, {
          key: 'pending',
          label: 'Pending',
          coveredAmount: 0,
          remainingAmount: amt,
        });
      }
    }
  };

  allocateSide('lend', 'repayment_received');
  allocateSide('borrow', 'repayment_made');

  for (const rec of personRecords) {
    if (rec.kind === 'repayment_received' || rec.kind === 'repayment_made') {
      statusMap.set(rec.id, {
        key: 'repayment',
        label: rec.kind === 'repayment_received' ? 'Received' : 'Paid',
        coveredAmount: Math.abs(Number(rec.amount) || 0),
        remainingAmount: 0,
      });
    }
  }

  return statusMap;
}

export function groupIOURecordsByDate(records = []) {
  if (!records.length) return [];
  const sorted = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const map = new Map();
  for (const rec of sorted) {
    const dateKey = getLocalDateKey(rec.date);
    if (!map.has(dateKey)) {
      map.set(dateKey, {
        dateKey,
        label: formatDateGroupHeader(rec.date),
        items: [],
      });
    }
    map.get(dateKey).items.push(rec);
  }
  return Array.from(map.values());
}

export const IOU_KIND_META = {
  lend: {
    label: 'Lent Money',
    shortLabel: 'Lent',
    badgeClass: 'bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/25',
    amountPrefix: '+',
    description: 'They owe you',
  },
  borrow: {
    label: 'Borrowed Money',
    shortLabel: 'Borrowed',
    badgeClass: 'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/25',
    amountPrefix: '-',
    description: 'You owe them',
  },
  repayment_received: {
    label: 'Repayment Received',
    shortLabel: 'Received',
    badgeClass: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/25',
    amountPrefix: '+',
    description: 'Cash received back',
  },
  repayment_made: {
    label: 'Repayment Made',
    shortLabel: 'Repaid',
    badgeClass: 'bg-[#BF5AF2]/15 text-[#BF5AF2] border-[#BF5AF2]/25',
    amountPrefix: '-',
    description: 'Paid back',
  },
};
