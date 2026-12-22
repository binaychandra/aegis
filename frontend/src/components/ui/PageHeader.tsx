import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChocolateGrid } from './Motifs';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  status?: { label: string; tone?: 'mint' | 'gold' | 'berry' };
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const toneClass = {
  mint: 'bg-mint/15 text-mint',
  gold: 'bg-gold/15 text-caramel',
  berry: 'bg-berry/15 text-berry',
};

const PageHeader: React.FC<PageHeaderProps> = ({ eyebrow, title, description, icon: Icon, status, actions, children }) => (
  <header className="relative overflow-hidden bg-surface border-b border-line">
    <ChocolateGrid />
    <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-gold/10 blur-3xl" />
    <div className="relative max-w-[1600px] mx-auto px-8 py-8">
      <div className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          {Icon && (
            <div className="p-3 rounded-2xl bg-gold-glow shadow-glow shrink-0">
              <Icon className="w-6 h-6 text-[#2B1A12]" />
            </div>
          )}
          <div className="min-w-0">
            <div className="eyebrow mb-1">{eyebrow}</div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-3xl font-bold text-ink">{title}</h1>
              {status && (
                <span className={`chip ${toneClass[status.tone ?? 'mint']}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {status.label}
                </span>
              )}
            </div>
            {description && <p className="text-muted mt-1">{description}</p>}
          </div>
        </div>
        {actions && <div className="hidden lg:flex items-center gap-3 shrink-0">{actions}</div>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </div>
  </header>
);

export default PageHeader;
