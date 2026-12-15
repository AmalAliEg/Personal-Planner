import { Plus, Menu, X } from 'lucide-react';
import { useState } from 'react';

export type NavTab = 'overview' | 'calendar' | 'tree' | 'kanban' | 'companies' | 'tools';

interface TopNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenAddModal: () => void;
}

const NAV_ITEMS: { id: NavTab; labelEn: string; labelAr: string }[] = [
  { id: 'overview', labelEn: 'Overview', labelAr: 'اليوم' },
  { id: 'calendar', labelEn: 'Calendar', labelAr: 'التقويم' },
  { id: 'tree', labelEn: 'ISTQB & Tree', labelAr: 'الشجرة' },
  { id: 'kanban', labelEn: 'Kanban', labelAr: 'الكانبان' },
  { id: 'companies', labelEn: 'Companies', labelAr: 'الشركات' },
  { id: 'tools', labelEn: 'Docs & Sheets', labelAr: 'الأدوات' },
];

export function TopNav({ activeTab, onChangeTab, onOpenAddModal }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E2E8F0]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeTab('overview')}
          className="flex items-baseline gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="text-[17px] font-semibold tracking-tight text-[#111827]">
            Masar QA
          </span>
          <span className="font-arabic text-sm font-medium text-[#6B7280]">
            مسار التخطيط
          </span>
        </button>

        {/* Zone 2: Single-line Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`whitespace-nowrap shrink-0 py-5 text-sm transition-colors border-b-2 cursor-pointer ${
                  isActive
                    ? 'border-[#1E3A5F] text-[#111827] font-semibold'
                    : 'border-transparent text-[#4B5563] hover:text-[#111827] font-medium'
                }`}
              >
                <span>{item.labelEn}</span>
                <span className="font-arabic text-xs text-[#6B7280] ml-1.5">
                  {item.labelAr}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#162D4A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lab / Task</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-md border border-[#E2E8F0] text-[#4B5563] hover:text-[#111827] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChangeTab(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm ${
                  isActive
                    ? 'bg-[#F1F5F9] text-[#1E3A5F] font-semibold'
                    : 'text-[#4B5563] hover:bg-[#F8F9FA]'
                }`}
              >
                <span>{item.labelEn}</span>
                <span className="font-arabic text-xs text-[#6B7280]">{item.labelAr}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
