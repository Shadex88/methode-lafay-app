import React from 'react';
import BottomNav from './BottomNav';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <main className="pb-24 px-4 pt-4 max-w-2xl mx-auto">
        {children}
      </main>
      <BottomNav />
    </div>
  );
};

export default Layout;
