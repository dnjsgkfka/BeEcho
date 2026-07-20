import React from 'react';
import { TAB_ITEMS } from '../../constants/navigation';
import { TabIcon } from '../ui';

const BottomNavigation = ({ activeTab, onChangeTab }) => (
  <nav className="fixed bottom-0 z-20 grid grid-cols-4 bg-white border-t border-[rgba(9,19,31,0.06)] w-full max-w-[480px] left-1/2 -translate-x-1/2 gap-[0.625rem] px-[1.125rem] pt-3 pb-[calc(1.125rem+env(safe-area-inset-bottom))] [box-shadow:0_-12px_15px_rgba(9,19,31,0.02)]" aria-label="하단 내비게이션 바">
    {TAB_ITEMS.map((item) => (
      <button
        key={item.id}
        type="button"
        className={`border-none bg-transparent flex flex-col gap-1.5 items-center justify-center text-xs font-semibold cursor-pointer min-h-[44px] py-[0.375rem] [&>svg]:w-[1.375rem] [&>svg]:h-[1.375rem] [&>svg]:block [&>svg]:shrink-0 ${activeTab === item.id ? 'text-[var(--primary)]' : 'text-[var(--muted)]'}`}
        onClick={() => onChangeTab(item.id)}
      >
        <TabIcon name={item.icon} active={activeTab === item.id} />
        {item.label}
      </button>
    ))}
  </nav>
);

export default BottomNavigation;

