import React, { useState } from 'react';
import {
  Building2,
  User,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  Plus,
  Pencil,
  LayoutGrid,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import CategoryIcon, { CATEGORY_ICON_NAMES } from '../common/CategoryIcon';

function EditableListRow({
  icon: Icon,
  label,
  value,
  placeholder,
  isEditing,
  onStartEdit,
  onCancel,
  onSave,
}) {
  const [draft, setDraft] = useState(value);

  const handleOpen = () => {
    setDraft(value || '');
    onStartEdit();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(draft);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="py-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#858585] flex items-center gap-2.5">
            <Icon className="w-4 h-4 text-white" />
            {label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            autoFocus
            className="flex-1 bg-[#171815] border border-[#242424] focus:border-white/40 rounded-xl px-3 py-2 text-xs text-white placeholder-[#858585] outline-none"
          />
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel"
            className="w-8 h-8 rounded-xl bg-[#171815] border border-[#242424] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <button
            type="submit"
            aria-label="Save"
            className="w-8 h-8 rounded-xl bg-white hover:bg-[#E5E5E5] text-black flex items-center justify-center transition-colors"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#10110E] -mx-2 px-2 rounded-xl transition-colors group"
    >
      <span className="text-[13px] font-medium text-white flex items-center gap-3 min-w-0">
        <Icon className="w-4 h-4 text-[#858585] group-hover:text-white transition-colors flex-shrink-0" />
        <span className="truncate">{label}</span>
      </span>

      <span className="flex items-center gap-1.5 min-w-0">
        <span className="text-[13px] text-[#858585] truncate max-w-[170px] sm:max-w-[240px]">
          {value || 'Not set'}
        </span>
        <ChevronRight className="w-4 h-4 text-[#858585] flex-shrink-0" />
      </span>
    </button>
  );
}

/**
 * Inline row editor shared for creating and renaming categories with icon selection.
 */
function CategoryEditorRow({ initialLabel = '', initialIcon = 'Layers', onSave, onCancel }) {
  const [label, setLabel] = useState(initialLabel);
  const [icon, setIcon] = useState(initialIcon);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ label, icon });
  };

  return (
    <form onSubmit={handleSubmit} className="py-3 flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Category name"
          autoFocus
          className="flex-1 bg-[#171815] border border-[#242424] focus:border-white/40 rounded-xl px-3 py-2 text-xs text-white placeholder-[#858585] outline-none"
        />
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel category edit"
          className="w-8 h-8 rounded-xl bg-[#171815] border border-[#242424] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <button
          type="submit"
          aria-label="Save category"
          className="w-8 h-8 rounded-xl bg-white hover:bg-[#E5E5E5] text-black flex items-center justify-center transition-colors"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
      </div>

      {/* Icon Picker Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {CATEGORY_ICON_NAMES.map((iconName) => {
          const active = icon === iconName;
          return (
            <button
              key={iconName}
              type="button"
              onClick={() => setIcon(iconName)}
              aria-label={`Select ${iconName} icon`}
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border transition-colors ${
                active
                  ? 'bg-white text-black border-white'
                  : 'bg-[#171815] text-[#858585] hover:text-white border-[#242424]'
              }`}
            >
              <CategoryIcon name={iconName} className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>
    </form>
  );
}

export default function SettingsView() {
  const {
    userProfile,
    setUserProfile,
    updateBankName,
    clearAllData,
    showToast,
    expenseCategories,
    incomeCategories,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useFinance();

  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [categoryTab, setCategoryTab] = useState('expense');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const bankName = userProfile.bankName || 'Kotak Mahindra Bank';
  const activeCategoryList = categoryTab === 'income' ? incomeCategories : expenseCategories;

  const saveDisplayName = (rawValue) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      showToast('Please enter a display name', 'error');
      return;
    }
    setUserProfile((prev) => ({
      ...prev,
      name: trimmed,
    }));
    setEditingField(null);
    showToast('Display name updated');
  };

  if (isManagingCategories) {
    return (
      <div className="flex flex-col gap-5 max-w-lg mx-auto w-full pb-32 md:pb-8">
        {/* Sub-screen Header: Back button left, centered Categories title */}
        <div className="pt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setIsManagingCategories(false);
              setEditingCategoryId(null);
              setIsAddingCategory(false);
            }}
            aria-label="Back to Settings"
            className="w-9 h-9 rounded-full bg-[#10110E] border border-[#242424] flex items-center justify-center text-[#858585] hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <h1 className="text-lg font-bold text-white tracking-tight text-center">
            Categories
          </h1>

          <div className="w-9" />
        </div>

        {/* Expense / Income Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#10110E] border border-[#242424]">
          {['expense', 'income'].map((tab) => {
            const active = categoryTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setCategoryTab(tab);
                  setEditingCategoryId(null);
                  setIsAddingCategory(false);
                }}
                className={`py-2 rounded-xl text-xs font-semibold capitalize transition-colors ${
                  active ? 'bg-[#171815] text-white' : 'text-[#858585] hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Categories List */}
        <div className="divide-y divide-[#242424] border-y border-[#242424]">
          {activeCategoryList.map((cat) =>
            editingCategoryId === cat.id ? (
              <CategoryEditorRow
                key={cat.id}
                initialLabel={cat.label}
                initialIcon={cat.icon || 'Layers'}
                onCancel={() => setEditingCategoryId(null)}
                onSave={(updates) => {
                  const res = updateCategory(categoryTab, cat.id, updates);
                  if (res.ok) setEditingCategoryId(null);
                }}
              />
            ) : (
              <div
                key={cat.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingCategory(false);
                    setEditingCategoryId(cat.id);
                  }}
                  className="flex-1 flex items-center gap-3 min-w-0 text-left group"
                >
                  <CategoryIcon
                    name={cat.icon}
                    className="w-4 h-4 text-[#858585] group-hover:text-white transition-colors flex-shrink-0"
                  />
                  <span className="text-[13px] font-medium text-white truncate">
                    {cat.label}
                  </span>
                </button>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingCategory(false);
                      setEditingCategoryId(cat.id);
                    }}
                    aria-label={`Edit ${cat.label}`}
                    className="w-7 h-7 rounded-lg text-[#858585] hover:text-white hover:bg-[#171815] flex items-center justify-center transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {activeCategoryList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteCategory(categoryTab, cat.id)}
                      aria-label={`Delete ${cat.label}`}
                      className="w-7 h-7 rounded-lg text-[#858585] hover:text-red-400 hover:bg-[#171815] flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )
          )}

          {isAddingCategory ? (
            <CategoryEditorRow
              onCancel={() => setIsAddingCategory(false)}
              onSave={(payload) => {
                const res = addCategory(categoryTab, payload);
                if (res.ok) setIsAddingCategory(false);
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingCategoryId(null);
                setIsAddingCategory(true);
              }}
              className="w-full py-3.5 flex items-center gap-2.5 text-[13px] font-medium text-[#858585] hover:text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Centered Header */}
      <div className="pt-1 flex items-center justify-center">
        <h1 className="text-lg font-bold text-white tracking-tight text-center">
          Settings
        </h1>
      </div>

      {/* Flat Profile Row */}
      <div className="flex items-center gap-3.5 pb-4 border-b border-[#242424]">
        <img
          src={userProfile.avatar}
          alt={userProfile.name}
          className="w-12 h-12 rounded-full object-cover border border-[#242424] flex-shrink-0"
        />
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white truncate">{userProfile.name}</h2>
          <p className="text-xs text-[#858585] truncate mt-0.5">{bankName}</p>
        </div>
      </div>

      {/* Account & Categories List Section */}
      <section className="flex flex-col">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#858585] pb-2">
          Account
        </h3>
        <div className="divide-y divide-[#242424] border-y border-[#242424]">
          <EditableListRow
            icon={Building2}
            label="Bank Name"
            value={bankName}
            placeholder="e.g. Kotak Mahindra Bank"
            isEditing={editingField === 'bankName'}
            onStartEdit={() => setEditingField('bankName')}
            onCancel={() => setEditingField(null)}
            onSave={(val) => {
              if (!val.trim()) {
                showToast('Please enter a bank name', 'error');
                return;
              }
              updateBankName(val);
              setEditingField(null);
            }}
          />

          <EditableListRow
            icon={User}
            label="Display Name"
            value={userProfile.name}
            placeholder="Your name"
            isEditing={editingField === 'name'}
            onStartEdit={() => setEditingField('name')}
            onCancel={() => setEditingField(null)}
            onSave={saveDisplayName}
          />

          <button
            type="button"
            onClick={() => {
              setEditingField(null);
              setIsManagingCategories(true);
            }}
            className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#10110E] -mx-2 px-2 rounded-xl transition-colors group"
          >
            <span className="text-[13px] font-medium text-white flex items-center gap-3 min-w-0">
              <LayoutGrid className="w-4 h-4 text-[#858585] group-hover:text-white transition-colors flex-shrink-0" />
              <span className="truncate">Categories</span>
            </span>

            <span className="flex items-center gap-1.5 min-w-0">
              <span className="text-[13px] text-[#858585]">
                {expenseCategories.length + incomeCategories.length}
              </span>
              <ChevronRight className="w-4 h-4 text-[#858585] flex-shrink-0" />
            </span>
          </button>
        </div>
      </section>

      {/* Data Management List Section */}
      <section className="flex flex-col">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#858585] pb-2">
          Data
        </h3>
        <div className="divide-y divide-[#242424] border-y border-[#242424]">
          {!showConfirmClear ? (
            <button
              type="button"
              onClick={() => setShowConfirmClear(true)}
              className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#10110E] -mx-2 px-2 rounded-xl transition-colors"
            >
              <span className="text-[13px] font-medium text-red-400 flex items-center gap-3">
                <Trash2 className="w-4 h-4" />
                Clear All Transactions &amp; Reset
              </span>
              <ChevronRight className="w-4 h-4 text-[#858585]" />
            </button>
          ) : (
            <div className="py-3.5 flex items-center justify-between gap-3">
              <span className="text-xs text-red-300 font-medium">
                Reset all data to ₹0?
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowConfirmClear(false)}
                  className="py-1.5 px-3 rounded-xl bg-[#171815] border border-[#242424] text-xs text-white font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllData();
                    setShowConfirmClear(false);
                  }}
                  className="py-1.5 px-3 rounded-xl bg-red-500 hover:bg-red-600 text-xs text-white font-semibold transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
