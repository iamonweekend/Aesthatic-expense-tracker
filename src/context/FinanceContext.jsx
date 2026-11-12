import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE
} from '../data/initialData';
import {
  computeGlobalIOUMetrics,
  computePersonBalanceSummary,
  roundCurrency,
} from '../utils/iouHelpers';

const FinanceContext = createContext(null);

const STORAGE_KEYS = {
  TRANSACTIONS: 'apex_v2_transactions',
  PROFILE: 'apex_v2_user_profile',
  PEOPLE: 'apex_v2_people',
  IOU_RECORDS: 'apex_v2_iou_records',
  CATEGORIES: 'apex_v2_categories',
};

const DEFAULT_CATEGORIES = {
  expense: EXPENSE_CATEGORIES,
  income: INCOME_CATEGORIES,
};

function readJsonStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function FinanceProvider({ children }) {
  // 1. Transactions state - starts completely empty with 0 balance
  const [transactions, setTransactions] = useState(() =>
    readJsonStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS)
  );

  // 2. User profile state (includes bankName: 'Kotak Mahindra Bank')
  const [userProfile, setUserProfile] = useState(() =>
    readJsonStorage(STORAGE_KEYS.PROFILE, INITIAL_USER_PROFILE)
  );

  // 3. Lend & Borrow state (kept strictly separate from expense/income reports)
  const [people, setPeople] = useState(() =>
    readJsonStorage(STORAGE_KEYS.PEOPLE, [])
  );

  const [iouRecords, setIouRecords] = useState(() =>
    readJsonStorage(STORAGE_KEYS.IOU_RECORDS, [])
  );

  // 4. Custom Categories state (persisted, editable in Settings)
  const [categories, setCategories] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.CATEGORIES, null);
    if (saved && Array.isArray(saved.expense) && Array.isArray(saved.income)) {
      return saved;
    }
    return DEFAULT_CATEGORIES;
  });

  // 5. Toasts state
  const [toasts, setToasts] = useState([]);

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.IOU_RECORDS, JSON.stringify(iouRecords));
  }, [iouRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  // Toast Helper
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Normal Income & Expense Metrics (never distorted by IOU records)
  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let todayExpense = 0;
    let weeklyExpense = 0;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    transactions.forEach((t) => {
      const amount = Number(t.amount) || 0;
      const tDate = new Date(t.date);

      if (t.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;

        if (tDate >= startOfToday && tDate <= endOfToday) {
          todayExpense += amount;
        }
        if (tDate >= sevenDaysAgo && tDate <= endOfToday) {
          weeklyExpense += amount;
        }
      }
    });

    const totalBalance = totalIncome - totalExpense;

    return {
      totalBalance,
      todayExpense,
      weeklyExpense,
      totalIncome,
      totalExpense,
      balanceChangePct: totalBalance !== 0 ? '+0.0%' : '0.0%',
      todayExpensePct: todayExpense > 0 ? '+1.4%' : '0.0%',
      weeklyExpensePct: weeklyExpense > 0 ? '+2.0%' : '0.0%',
    };
  }, [transactions]);

  // Category-wise Spending (strictly expenses)
  const categorySpending = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.type === 'expense') {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      }
    });
    return map;
  }, [transactions]);

  // IOU Financial Metrics & Per-Person Summaries
  const iouMetrics = useMemo(
    () => computeGlobalIOUMetrics(people, iouRecords),
    [people, iouRecords]
  );

  const peopleWithBalances = useMemo(
    () =>
      people.map((person) => ({
        ...person,
        summary: computePersonBalanceSummary(person, iouRecords),
      })),
    [people, iouRecords]
  );

  const availableCash = useMemo(
    () => roundCurrency(metrics.totalBalance + iouMetrics.iouCashImpact),
    [metrics.totalBalance, iouMetrics.iouCashImpact]
  );

  const formatTxDisplayDate = (dateInput) => {
    const dateObj = dateInput ? new Date(dateInput) : new Date();
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('default', { month: 'long' });
    const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase();
    return `${day} ${month} · ${time}`;
  };

  // Add Normal Expense / Income Transaction
  const addTransaction = (newTx) => {
    const id = 'tx-' + Date.now();
    const displayDate = formatTxDisplayDate(newTx.date);

    const fullTx = {
      id,
      displayDate,
      account: userProfile.bankName || 'Kotak Mahindra Bank',
      ...newTx,
      amount: Number(newTx.amount),
    };

    setTransactions((prev) => [fullTx, ...prev]);
    showToast(`Added ${newTx.type === 'income' ? 'Income' : 'Expense'}: ₹${Number(newTx.amount).toLocaleString('en-IN')}`);
    return fullTx;
  };

  // Update Normal Transaction
  const updateTransaction = (id, updatedData) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextDate = updatedData.date || t.date;
        return {
          ...t,
          ...updatedData,
          displayDate: updatedData.date ? formatTxDisplayDate(nextDate) : t.displayDate,
          amount: Number(updatedData.amount ?? t.amount),
        };
      })
    );
    showToast('Transaction updated successfully');
  };

  // Delete Normal Transaction
  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    showToast('Transaction removed', 'info');
  };

  // --- People CRUD ---
  const addPerson = ({ name, note = '' }) => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return { ok: false, error: 'Please enter a name' };

    const person = {
      id: 'person-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: trimmed,
      note: String(note || '').trim(),
      settled: false,
      settledAt: null,
      createdAt: new Date().toISOString(),
    };
    setPeople((prev) => [person, ...prev]);
    showToast(`Added ${trimmed} to People & Balances`);
    return { ok: true, person };
  };

  const updatePerson = (id, updates) => {
    const nextName = updates.name !== undefined ? String(updates.name).trim() : undefined;
    if (nextName !== undefined && !nextName) {
      return { ok: false, error: 'Name cannot be empty' };
    }

    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          ...updates,
          ...(nextName !== undefined ? { name: nextName } : {}),
          ...(updates.note !== undefined ? { note: String(updates.note).trim() } : {}),
        };
      })
    );
    if (updates.name !== undefined || updates.note !== undefined) {
      showToast('Person updated');
    }
    return { ok: true };
  };

  const deletePerson = (id) => {
    const target = people.find((p) => p.id === id);
    setPeople((prev) => prev.filter((p) => p.id !== id));
    setIouRecords((prev) => prev.filter((r) => r.personId !== id));
    showToast(`Removed ${target?.name || 'person'} and their records`, 'info');
  };

  const markPersonSettled = (personId) => {
    const person = people.find((p) => p.id === personId);
    if (!person) return { ok: false, error: 'Person not found' };

    const summary = computePersonBalanceSummary(person, iouRecords);
    if (summary.outstandingLent > 0 || summary.outstandingBorrowed > 0) {
      return { ok: false, error: 'Outstanding balance must be ₹0 before marking settled' };
    }

    setPeople((prev) =>
      prev.map((p) =>
        p.id === personId ? { ...p, settled: true, settledAt: new Date().toISOString() } : p
      )
    );
    showToast(`${person.name} marked as Settled`);
    return { ok: true };
  };

  // Helper to refresh a person's explicit settled flag cleanly after record changes
  const syncPersonSettlement = (personId, nextRecords) => {
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== personId) return p;
        const summary = computePersonBalanceSummary(p, nextRecords);
        if (summary.outstandingLent > 0 || summary.outstandingBorrowed > 0 || !summary.hasActivity) {
          return { ...p, settled: false, settledAt: null };
        }
        return p;
      })
    );
  };

  // --- IOU Record CRUD (Lend, Borrow, Repayment Received, Repayment Made) ---
  const addIOURecord = ({ personId, kind, amount, date, notes = '' }) => {
    const numericAmount = roundCurrency(amount);
    if (!personId) return { ok: false, error: 'Please select a person' };
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return { ok: false, error: 'Enter an amount greater than ₹0' };
    }

    const person = people.find((p) => p.id === personId);
    if (!person) return { ok: false, error: 'Selected person was not found' };

    const currentSummary = computePersonBalanceSummary(person, iouRecords);
    if (kind === 'repayment_received' && numericAmount > currentSummary.outstandingLent) {
      return {
        ok: false,
        error: `Repayment cannot exceed ₹${currentSummary.outstandingLent.toLocaleString('en-IN')} owed to you`,
      };
    }
    if (kind === 'repayment_made' && numericAmount > currentSummary.outstandingBorrowed) {
      return {
        ok: false,
        error: `Repayment cannot exceed ₹${currentSummary.outstandingBorrowed.toLocaleString('en-IN')} you owe`,
      };
    }

    const record = {
      id: 'iou-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      personId,
      kind,
      amount: numericAmount,
      date: date || new Date().toISOString(),
      notes: String(notes || '').trim(),
      createdAt: new Date().toISOString(),
    };

    const nextRecords = [record, ...iouRecords];
    setIouRecords(nextRecords);
    syncPersonSettlement(personId, nextRecords);

    const toastMap = {
      lend: `Lent ₹${numericAmount.toLocaleString('en-IN')} to ${person.name}`,
      borrow: `Borrowed ₹${numericAmount.toLocaleString('en-IN')} from ${person.name}`,
      repayment_received: `Recorded ₹${numericAmount.toLocaleString('en-IN')} repaid by ${person.name}`,
      repayment_made: `Recorded ₹${numericAmount.toLocaleString('en-IN')} repaid to ${person.name}`,
    };
    showToast(toastMap[kind] || 'Record saved');
    return { ok: true, record };
  };

  const updateIOURecord = (id, updates) => {
    const existing = iouRecords.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'Record not found' };

    const nextKind = updates.kind || existing.kind;
    const nextPersonId = updates.personId || existing.personId;
    const numericAmount =
      updates.amount !== undefined ? roundCurrency(updates.amount) : existing.amount;

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return { ok: false, error: 'Amount must be greater than ₹0' };
    }

    const otherRecords = iouRecords.filter((r) => r.id !== id);
    const targetPerson = people.find((p) => p.id === nextPersonId);
    if (!targetPerson) return { ok: false, error: 'Person not found' };

    const baseSummary = computePersonBalanceSummary(targetPerson, otherRecords);

    if (nextKind === 'repayment_received' && numericAmount > baseSummary.outstandingLent) {
      return {
        ok: false,
        error: `Repayment cannot exceed ₹${baseSummary.outstandingLent.toLocaleString('en-IN')} lent`,
      };
    }
    if (nextKind === 'repayment_made' && numericAmount > baseSummary.outstandingBorrowed) {
      return {
        ok: false,
        error: `Repayment cannot exceed ₹${baseSummary.outstandingBorrowed.toLocaleString('en-IN')} borrowed`,
      };
    }

    // Prevent reducing a principal amount below already-recorded repayments on that side
    if (nextKind === 'lend') {
      const nextLent = roundCurrency(baseSummary.totalLent + numericAmount);
      if (nextLent < baseSummary.totalRepaidReceived) {
        return {
          ok: false,
          error: `Total lent cannot be less than ₹${baseSummary.totalRepaidReceived.toLocaleString('en-IN')} already repaid`,
        };
      }
    }
    if (nextKind === 'borrow') {
      const nextBorrowed = roundCurrency(baseSummary.totalBorrowed + numericAmount);
      if (nextBorrowed < baseSummary.totalRepaidMade) {
        return {
          ok: false,
          error: `Total borrowed cannot be less than ₹${baseSummary.totalRepaidMade.toLocaleString('en-IN')} already repaid`,
        };
      }
    }

    const nextRecords = iouRecords.map((r) =>
      r.id === id
        ? {
            ...r,
            ...updates,
            kind: nextKind,
            personId: nextPersonId,
            amount: numericAmount,
            notes: updates.notes !== undefined ? String(updates.notes).trim() : r.notes,
          }
        : r
    );

    setIouRecords(nextRecords);
    syncPersonSettlement(nextPersonId, nextRecords);
    if (existing.personId !== nextPersonId) {
      syncPersonSettlement(existing.personId, nextRecords);
    }
    showToast('Record updated');
    return { ok: true };
  };

  const deleteIOURecord = (id) => {
    const existing = iouRecords.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'Record not found' };

    const nextRecords = iouRecords.filter((r) => r.id !== id);
    const person = people.find((p) => p.id === existing.personId);
    if (person) {
      const nextSummary = computePersonBalanceSummary(person, nextRecords);
      if (existing.kind === 'lend' && nextSummary.totalLent < nextSummary.totalRepaidReceived) {
        const msg = 'Delete or reduce repayments received before removing this lent entry';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
      if (existing.kind === 'borrow' && nextSummary.totalBorrowed < nextSummary.totalRepaidMade) {
        const msg = 'Delete or reduce repayments made before removing this borrowed entry';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    }

    setIouRecords(nextRecords);
    syncPersonSettlement(existing.personId, nextRecords);
    showToast('Record deleted', 'info');
    return { ok: true };
  };

  // --- Category CRUD ---
  const addCategory = (kind, { label, icon = 'Layers' }) => {
    const typeKey = kind === 'income' ? 'income' : 'expense';
    const trimmed = String(label || '').trim();
    if (!trimmed) {
      showToast('Please enter a category name', 'error');
      return { ok: false };
    }
    const existingList = categories[typeKey] || [];
    if (existingList.some((c) => c.label.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`"${trimmed}" already exists`, 'error');
      return { ok: false };
    }
    const nextItem = { id: trimmed, label: trimmed, icon, color: '#FFFFFF' };
    setCategories((prev) => ({
      ...prev,
      [typeKey]: [...(prev[typeKey] || []), nextItem],
    }));
    showToast(`Added "${trimmed}" category`);
    return { ok: true, category: nextItem };
  };

  const updateCategory = (kind, oldId, { label, icon }) => {
    const typeKey = kind === 'income' ? 'income' : 'expense';
    const trimmed = String(label || '').trim();
    if (!trimmed) {
      showToast('Category name cannot be empty', 'error');
      return { ok: false };
    }
    const existingList = categories[typeKey] || [];
    const duplicate = existingList.some(
      (c) => c.id !== oldId && c.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      showToast(`"${trimmed}" already exists`, 'error');
      return { ok: false };
    }

    setCategories((prev) => ({
      ...prev,
      [typeKey]: (prev[typeKey] || []).map((c) =>
        c.id === oldId
          ? { ...c, id: trimmed, label: trimmed, icon: icon || c.icon || 'Layers' }
          : c
      ),
    }));

    if (oldId !== trimmed) {
      setTransactions((prev) =>
        prev.map((tx) => {
          if (tx.type !== typeKey || tx.category !== oldId) return tx;
          const nextTitle = tx.title === oldId ? trimmed : tx.title;
          return { ...tx, category: trimmed, title: nextTitle };
        })
      );
    }

    showToast(`Updated category to "${trimmed}"`);
    return { ok: true };
  };

  const deleteCategory = (kind, id) => {
    const typeKey = kind === 'income' ? 'income' : 'expense';
    const existingList = categories[typeKey] || [];
    if (existingList.length <= 1) {
      showToast('Keep at least one category', 'error');
      return { ok: false };
    }
    setCategories((prev) => ({
      ...prev,
      [typeKey]: (prev[typeKey] || []).filter((c) => c.id !== id),
    }));
    showToast(`Removed "${id}" category`, 'info');
    return { ok: true };
  };

  // Update Bank Name
  const updateBankName = (newBankName) => {
    setUserProfile((prev) => ({
      ...prev,
      bankName: newBankName.trim()
    }));
    showToast(`Primary bank updated to ${newBankName}`);
  };

  // Clear all data
  const clearAllData = () => {
    setTransactions([]);
    setPeople([]);
    setIouRecords([]);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.PEOPLE);
    localStorage.removeItem(STORAGE_KEYS.IOU_RECORDS);
    showToast('All data cleared. Balance reset to ₹0', 'info');
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        userProfile,
        setUserProfile,
        updateBankName,
        bankName: userProfile.bankName || 'Kotak Mahindra Bank',
        metrics,
        categorySpending,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        // Categories
        expenseCategories: categories.expense,
        incomeCategories: categories.income,
        addCategory,
        updateCategory,
        deleteCategory,
        // Lend & Borrow
        people,
        peopleWithBalances,
        iouRecords,
        iouMetrics,
        availableCash,
        addPerson,
        updatePerson,
        deletePerson,
        markPersonSettled,
        addIOURecord,
        updateIOURecord,
        deleteIOURecord,
        // Reset & Toasts
        clearAllData,
        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
