import React, { useState } from 'react';
import { useFinance } from './context/FinanceContext';
import Toast from './components/common/Toast';
import DesktopSidebar from './components/layout/DesktopSidebar';
import MobileBottomNav from './components/layout/MobileBottomNav';

// Views
import DashboardView from './components/views/DashboardView';
import TransactionsView from './components/views/TransactionsView';
import SettingsView from './components/views/SettingsView';

// Modals
import AddTransactionModal from './components/modals/AddTransactionModal';
import TransactionDetailModal from './components/modals/TransactionDetailModal';
import NotificationsModal from './components/modals/NotificationsModal';

// Mobile Frame Preview Icon
import { Smartphone } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [phoneFrameMode, setPhoneFrameMode] = useState(false);

  // Modals state
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [addTxType, setAddTxType] = useState('expense');
  const [editTxData, setEditTxData] = useState(null);
  const [detailTx, setDetailTx] = useState(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Handlers
  const handleOpenExpense = () => {
    setEditTxData(null);
    setAddTxType('expense');
    setIsAddTxOpen(true);
  };

  const handleOpenIncome = () => {
    setEditTxData(null);
    setAddTxType('income');
    setIsAddTxOpen(true);
  };

  const handleOpenAddGeneric = () => {
    setEditTxData(null);
    setAddTxType('expense');
    setIsAddTxOpen(true);
  };

  const handleEditTx = (tx) => {
    setEditTxData(tx);
    setAddTxType(tx.type || 'expense');
    setIsAddTxOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col md:flex-row antialiased selection:bg-[#20D76B] selection:text-black">
      {/* Toast Notification Provider */}
      <Toast />

      {/* Desktop Navigation Sidebar */}
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddTx={handleOpenAddGeneric}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top bar for View Switcher on desktop */}
        <div className="hidden md:flex items-center justify-between px-8 py-3 border-b border-white/[0.06] bg-[#0c0c0e]">
          <div className="flex items-center gap-2 text-xs text-[#8E8E93]">
            <span className="w-2 h-2 rounded-full bg-[#20D76B] animate-pulse" />
            <span className="font-medium">Apex High-Net-Worth Node</span>
            <span>·</span>
            <span>Local Persistent Ledger</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPhoneFrameMode(!phoneFrameMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                phoneFrameMode
                  ? 'bg-[#20D76B] text-black shadow-glow-green'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
              }`}
              title="Toggle iPhone Frame View (Reference Mockup)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{phoneFrameMode ? 'Phone Frame Active' : 'Preview Mobile Frame'}</span>
            </button>
          </div>
        </div>

        {/* View Container */}
        <div className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto ${phoneFrameMode ? 'flex justify-center items-start pt-6 bg-gradient-to-b from-[#0a0a0c] to-[#040404]' : ''}`}>
          
          {phoneFrameMode ? (
            /* Authentic iPhone Device Frame matching reference image */
            <div className="relative w-full max-w-[390px] rounded-[52px] bg-[#080808] border-[10px] border-[#222225] shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_35px_rgba(32,215,107,0.12)] p-4 pt-3 overflow-hidden min-h-[820px] transition-all">
              {/* Dynamic Island Mockup */}
              <div className="mx-auto w-28 h-6 bg-black rounded-full mb-3 flex items-center justify-end px-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#111113] border border-white/10"></span>
              </div>

              {/* In-Phone Views */}
              {activeTab === 'dashboard' && (
                <DashboardView
                  onOpenProfile={() => setActiveTab('settings')}
                  onGoToSettings={() => setActiveTab('settings')}
                  onOpenExpense={handleOpenExpense}
                  onOpenIncome={handleOpenIncome}
                  onSelectTransaction={(tx) => setDetailTx(tx)}
                  onViewAllTransactions={() => setActiveTab('transactions')}
                />
              )}

              {activeTab === 'transactions' && (
                <TransactionsView
                  onSelectTransaction={(tx) => setDetailTx(tx)}
                  onOpenAddTx={handleOpenAddGeneric}
                />
              )}

              {activeTab === 'settings' && <SettingsView />}
            </div>
          ) : (
            /* Full Responsive Layout */
            <div className="w-full">
              {activeTab === 'dashboard' && (
                <DashboardView
                  onOpenProfile={() => setActiveTab('settings')}
                  onGoToSettings={() => setActiveTab('settings')}
                  onOpenExpense={handleOpenExpense}
                  onOpenIncome={handleOpenIncome}
                  onSelectTransaction={(tx) => setDetailTx(tx)}
                  onViewAllTransactions={() => setActiveTab('transactions')}
                />
              )}

              {activeTab === 'transactions' && (
                <TransactionsView
                  onSelectTransaction={(tx) => setDetailTx(tx)}
                  onOpenAddTx={handleOpenAddGeneric}
                />
              )}

              {activeTab === 'settings' && <SettingsView />}
            </div>
          )}
        </div>
      </main>

      {/* Floating Bottom Nav for Mobile Screens */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddTx={handleOpenAddGeneric}
      />

      {/* Modals */}
      <AddTransactionModal
        isOpen={isAddTxOpen}
        onClose={() => setIsAddTxOpen(false)}
        initialType={addTxType}
        editTransaction={editTxData}
      />

      <TransactionDetailModal
        isOpen={!!detailTx}
        transaction={detailTx}
        onClose={() => setDetailTx(null)}
        onEdit={handleEditTx}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
    </div>
  );
}
