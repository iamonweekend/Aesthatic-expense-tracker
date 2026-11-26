import React, { useState } from 'react';
import { useFinance } from './context/FinanceContext';
import Toast from './components/common/Toast';
import DesktopSidebar from './components/layout/DesktopSidebar';
import MobileBottomNav from './components/layout/MobileBottomNav';

// Views
import DashboardView from './components/views/DashboardView';
import TransactionsView from './components/views/TransactionsView';
import SettingsView from './components/views/SettingsView';
import PeopleBalancesView from './components/people/PeopleBalancesView';

// Modals
import AddTransactionModal from './components/modals/AddTransactionModal';
import LendBorrowModal from './components/people/LendBorrowModal';
import TransactionDetailModal from './components/modals/TransactionDetailModal';
import NotificationsModal from './components/modals/NotificationsModal';

// Mobile Frame Preview Icon
import { Smartphone } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactionsSubTab, setTransactionsSubTab] = useState('ledger'); // 'ledger' | 'people'
  const [selectedPersonId, setSelectedPersonId] = useState(null);
  const [phoneFrameMode, setPhoneFrameMode] = useState(false);

  // Modals state
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [addTxType, setAddTxType] = useState('expense');
  const [editTxData, setEditTxData] = useState(null);
  const [isLendBorrowOpen, setIsLendBorrowOpen] = useState(false);
  const [lendBorrowKind, setLendBorrowKind] = useState('lend');
  const [lendBorrowFromPlus, setLendBorrowFromPlus] = useState(false);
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

  const handleOpenLendBorrow = (kind = 'lend', fromPlus = false) => {
    setIsAddTxOpen(false);
    setLendBorrowKind(kind);
    setLendBorrowFromPlus(fromPlus);
    setIsLendBorrowOpen(true);
  };

  const handleOpenPeople = () => {
    setSelectedPersonId(null);
    setActiveTab('people');
  };

  const handleOpenPersonDetail = (personId) => {
    setSelectedPersonId(personId);
    setActiveTab('people');
  };

  const handleEditTx = (tx) => {
    setEditTxData(tx);
    setAddTxType(tx.type || 'expense');
    setIsAddTxOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col md:flex-row antialiased selection:bg-white selection:text-black">
      {/* Toast Notification Provider */}
      <Toast />

      {/* Desktop Navigation Sidebar */}
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'transactions') setSelectedPersonId(null);
          setActiveTab(tab);
        }}
        onOpenAddTx={handleOpenAddGeneric}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top bar for View Switcher on desktop */}
        <div className="hidden md:flex items-center justify-between px-8 py-3 border-b border-[#242424] bg-[#000000]">
          <div className="flex items-center gap-2 text-xs text-[#858585]">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="font-medium">Meow Meow Tracker</span>
            <span>·</span>
            <span>Local Persistent Ledger</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPhoneFrameMode(!phoneFrameMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                phoneFrameMode
                  ? 'bg-white text-black'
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
        <div className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto ${phoneFrameMode ? 'flex justify-center items-start pt-6 bg-gradient-to-b from-[#050505] to-[#000000]' : ''}`}>
          
          {phoneFrameMode ? (
            /* Authentic iPhone Device Frame matching reference image */
            <div className="relative w-full max-w-[390px] rounded-[52px] bg-[#000000] border-[10px] border-[#171815] ring-1 ring-[#242424] shadow-[0_25px_70px_rgba(0,0,0,0.9)] p-4 pt-3 overflow-hidden min-h-[820px] transition-all">
              {/* Dynamic Island Mockup */}
              <div className="mx-auto w-28 h-6 bg-black rounded-full mb-3 flex items-center justify-end px-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10110E] border border-[#242424]"></span>
              </div>

              {/* In-Phone Views */}
              <div key={activeTab} className="view-transition">
                {activeTab === 'dashboard' && (
                  <DashboardView
                    onOpenProfile={() => setActiveTab('settings')}
                    onGoToSettings={() => setActiveTab('settings')}
                    onOpenExpense={handleOpenExpense}
                    onOpenIncome={handleOpenIncome}
                    onSelectTransaction={(tx) => setDetailTx(tx)}
                    onViewAllTransactions={() => {
                      setTransactionsSubTab('ledger');
                      setActiveTab('transactions');
                    }}
                    onOpenPeople={handleOpenPeople}
                    onSelectPerson={handleOpenPersonDetail}
                  />
                )}

                {activeTab === 'transactions' && (
                  <TransactionsView
                    subTab={transactionsSubTab}
                    onChangeSubTab={(tab) => {
                      setTransactionsSubTab(tab);
                      if (tab !== 'people') setSelectedPersonId(null);
                    }}
                    selectedPersonId={selectedPersonId}
                    onSelectPerson={setSelectedPersonId}
                    onSelectTransaction={(tx) => setDetailTx(tx)}
                    onOpenAddTx={handleOpenAddGeneric}
                    onOpenLendBorrow={(kind) => handleOpenLendBorrow(kind, false)}
                  />
                )}

                {activeTab === 'settings' && <SettingsView />}

                {activeTab === 'people' && (
                  <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
                    <PeopleBalancesView
                      selectedPersonId={selectedPersonId}
                      onSelectPerson={setSelectedPersonId}
                      onOpenLendBorrow={(kind) => handleOpenLendBorrow(kind, false)}
                      isInPhoneFrame={true}
                    />
                  </div>
                )}
              </div>

              <AddTransactionModal
                isOpen={isAddTxOpen}
                onClose={() => setIsAddTxOpen(false)}
                initialType={addTxType}
                editTransaction={editTxData}
                isInPhoneFrame={true}
                onSelectIOU={(kind) => handleOpenLendBorrow(kind, true)}
              />

              <LendBorrowModal
                isOpen={isLendBorrowOpen}
                onClose={() => setIsLendBorrowOpen(false)}
                initialKind={lendBorrowKind}
                defaultPersonId={selectedPersonId || ''}
                isInPhoneFrame={true}
              />
            </div>
          ) : (
            /* Full Responsive Layout */
            <div className="w-full">
              <div key={activeTab} className="view-transition w-full">
                {activeTab === 'dashboard' && (
                  <DashboardView
                    onOpenProfile={() => setActiveTab('settings')}
                    onGoToSettings={() => setActiveTab('settings')}
                    onOpenExpense={handleOpenExpense}
                    onOpenIncome={handleOpenIncome}
                    onSelectTransaction={(tx) => setDetailTx(tx)}
                    onViewAllTransactions={() => {
                      setTransactionsSubTab('ledger');
                      setActiveTab('transactions');
                    }}
                    onOpenPeople={handleOpenPeople}
                    onSelectPerson={handleOpenPersonDetail}
                  />
                )}

                {activeTab === 'transactions' && (
                  <TransactionsView
                    subTab={transactionsSubTab}
                    onChangeSubTab={(tab) => {
                      setTransactionsSubTab(tab);
                      if (tab !== 'people') setSelectedPersonId(null);
                    }}
                    selectedPersonId={selectedPersonId}
                    onSelectPerson={setSelectedPersonId}
                    onSelectTransaction={(tx) => setDetailTx(tx)}
                    onOpenAddTx={handleOpenAddGeneric}
                    onOpenLendBorrow={(kind) => handleOpenLendBorrow(kind, false)}
                  />
                )}

                {activeTab === 'settings' && <SettingsView />}

                {activeTab === 'people' && (
                  <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
                    <PeopleBalancesView
                      selectedPersonId={selectedPersonId}
                      onSelectPerson={setSelectedPersonId}
                      onOpenLendBorrow={(kind) => handleOpenLendBorrow(kind, false)}
                      isInPhoneFrame={false}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Floating Bottom Nav for Mobile Screens */}
      {!isAddTxOpen && !isLendBorrowOpen && (
        <MobileBottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab === 'people') {
              handleOpenPeople();
            } else if (tab === 'transactions') {
              setSelectedPersonId(null);
              setTransactionsSubTab('ledger');
              setActiveTab('transactions');
            } else {
              setActiveTab(tab);
            }
          }}
          onOpenAddTx={handleOpenAddGeneric}
        />
      )}

      {/* Modals */}
      {!phoneFrameMode && (
        <>
          <AddTransactionModal
            isOpen={isAddTxOpen}
            onClose={() => setIsAddTxOpen(false)}
            initialType={addTxType}
            editTransaction={editTxData}
            isInPhoneFrame={false}
            onSelectIOU={(kind) => handleOpenLendBorrow(kind, true)}
          />

          <LendBorrowModal
            isOpen={isLendBorrowOpen}
            onClose={() => setIsLendBorrowOpen(false)}
            initialKind={lendBorrowKind}
            defaultPersonId={selectedPersonId || ''}
            isInPhoneFrame={false}
          />
        </>
      )}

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
