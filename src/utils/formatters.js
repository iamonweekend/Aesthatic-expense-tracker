export function formatCurrency(amount, currency = 'INR') {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  const absAmount = Math.abs(Number(amount));

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(absAmount);

  const prefix = currency === 'INR' ? '₹ ' : '$ ';
  return `${amount < 0 ? '-' : ''}${prefix}${formatted}`;
}

export function formatSignedAmount(amount, symbol = '₹', options = {}) {
  const { showDecimals = true, showPlus = true } = options;
  const num = Number(amount) || 0;
  const absAmount = Math.abs(num);

  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(absAmount);

  if (num < 0) return `-${symbol}${formatted}`;
  if (showPlus) return `+${symbol}${formatted}`;
  return `${symbol}${formatted}`;
}

export function formatCompactNumber(num) {
  if (num >= 10000000) return `${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const SHORT_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function getLocalDateKey(dateInput) {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'unknown';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDateGroupHeader(dateInput) {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'UNKNOWN DATE';
  const now = new Date();
  const base = `${SHORT_DAYS[d.getDay()]}, ${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
  return d.getFullYear() !== now.getFullYear() ? `${base} ${d.getFullYear()}` : base;
}

export function formatShortTime(dateInput) {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${mins} ${period}`;
}

export const PERIOD_OPTIONS = [
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'year', label: 'This Year' },
  { id: 'all', label: 'All Time' },
];

export function getPeriodBounds(period, referenceDate = new Date()) {
  const y = referenceDate.getFullYear();
  const m = referenceDate.getMonth();
  const d = referenceDate.getDate();

  switch (period) {
    case 'today': {
      return {
        start: new Date(y, m, d, 0, 0, 0, 0),
        end: new Date(y, m, d, 23, 59, 59, 999),
      };
    }
    case 'week': {
      const day = referenceDate.getDay();
      const diffToMon = day === 0 ? 6 : day - 1;
      const start = new Date(y, m, d - diffToMon, 0, 0, 0, 0);
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59, 999);
      return { start, end };
    }
    case 'month': {
      return {
        start: new Date(y, m, 1, 0, 0, 0, 0),
        end: new Date(y, m + 1, 0, 23, 59, 59, 999),
      };
    }
    case 'year': {
      return {
        start: new Date(y, 0, 1, 0, 0, 0, 0),
        end: new Date(y, 11, 31, 23, 59, 59, 999),
      };
    }
    case 'all':
    default:
      return null;
  }
}

export function filterTransactionsByPeriod(transactions, period = 'month') {
  if (!Array.isArray(transactions)) return [];
  const bounds = getPeriodBounds(period);
  if (!bounds) return transactions;
  return transactions.filter((tx) => {
    const txDate = new Date(tx.date);
    if (isNaN(txDate.getTime())) return false;
    return txDate >= bounds.start && txDate <= bounds.end;
  });
}

export function computePeriodSummary(transactions) {
  let income = 0;
  let expense = 0;
  for (const tx of transactions) {
    const amt = Math.abs(Number(tx.amount) || 0);
    if (tx.type === 'income') {
      income += amt;
    } else {
      expense += amt;
    }
  }
  return {
    income,
    expense,
    netTotal: income - expense,
    totalFlow: income + expense,
  };
}

export function groupTransactionsByDate(transactions, sortDirection = 'desc') {
  if (!Array.isArray(transactions) || transactions.length === 0) return [];

  const sorted = [...transactions].sort((a, b) => {
    const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
    return sortDirection === 'asc' ? -diff : diff;
  });

  const groupsMap = new Map();
  for (const tx of sorted) {
    const dateKey = getLocalDateKey(tx.date);
    if (!groupsMap.has(dateKey)) {
      groupsMap.set(dateKey, {
        dateKey,
        label: formatDateGroupHeader(tx.date),
        netTotal: 0,
        expenseTotal: 0,
        incomeTotal: 0,
        items: [],
      });
    }
    const group = groupsMap.get(dateKey);
    const amt = Math.abs(Number(tx.amount) || 0);
    if (tx.type === 'income') {
      group.incomeTotal += amt;
      group.netTotal += amt;
    } else {
      group.expenseTotal += amt;
      group.netTotal -= amt;
    }
    group.items.push(tx);
  }

  return Array.from(groupsMap.values());
}
