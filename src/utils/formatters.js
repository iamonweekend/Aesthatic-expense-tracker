export function formatCurrency(amount, currency = 'INR') {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  const absAmount = Math.abs(Number(amount));
  
  // Format with Indian numbering system (lakhs/crores) or standard
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(absAmount);

  const prefix = currency === 'INR' ? '₹ ' : '$ ';
  return `${amount < 0 ? '-' : ''}${prefix}${formatted}`;
}

export function formatCompactNumber(number) {
  if (Math.abs(number) >= 10000000) {
    return (number / 10000000).toFixed(1) + ' Cr';
  }
  if (Math.abs(number) >= 100000) {
    return (number / 100000).toFixed(1) + ' L';
  }
  if (Math.abs(number) >= 1000) {
    return (number / 1000).toFixed(1) + 'k';
  }
  return number.toString();
}

export function formatDate(dateString) {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch (e) {
    return dateString;
  }
}

export function formatDateTime(dateString) {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const datePart = new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'long'
    }).format(d);
    
    const timePart = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(d).toLowerCase();

    return `${datePart} · ${timePart}`;
  } catch (e) {
    return dateString;
  }
}
