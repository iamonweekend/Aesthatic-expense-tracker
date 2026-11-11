import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE
} from '../data/initialData';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  // 1. Transactions state - starts completely empty with 0 balance
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('apex_v2_transactions');
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  // 2. User profile state (includes bankName: 'Kotak Mahindra Bank')
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('apex_v2_user_profile');
      return saved ? JSON.parse(saved) : INITIAL_USER_PROFILE;
    } catch {
      return INITIAL_USER_PROFILE;
    }
  });

  // 3. Toasts state
  const [toasts, setToasts] = useState([]);

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem('apex_v2_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('apex_v2_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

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

  // Financial Calculations - all start at 0
  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let todayExpense = 0;
    let weeklyExpense = 0;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    transactions.forEach((t) => {
      const amount = Number(t.amount) || 0;
      const tDate = new Date(t.date);

      if (t.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;

        // Check today
        if (tDate >= startOfToday) {
          todayExpense += amount;
        }

        // Check last 7 days
        if (tDate >= sevenDaysAgo) {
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

  // Category-wise Spending
  const categorySpending = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.type === 'expense') {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      }
    });
    return map;
  }, [transactions]);

  // Add Transaction
  const addTransaction = (newTx) => {
    const id = 'tx-' + Date.now();
    const dateObj = newTx.date ? new Date(newTx.date) : new Date();
    
    // Auto format display date
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('default', { month: 'long' });
    const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase();
    const displayDate = `${day} ${month} · ${time}`;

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

  // Update Transaction
  const updateTransaction = (id, updatedData) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedData, amount: Number(updatedData.amount || t.amount) } : t))
    );
    showToast('Transaction updated successfully');
  };

  // Delete Transaction
  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    showToast('Transaction removed', 'info');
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
    localStorage.removeItem('apex_v2_transactions');
    showToast('All transactions cleared. Balance reset to ₹0', 'info');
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
