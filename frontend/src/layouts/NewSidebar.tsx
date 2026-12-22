import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  BookOpen,
  MessageSquare,
  History,
  PanelLeftClose,
  ChevronRight,
  Settings,
  Layers,
  BookText,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import ThemeToggle from '../components/ui/ThemeToggle';

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const NewSidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar }) => {
  const location = useLocation();
  const [isAgentMode, setIsAgentMode] = useState(false);
  const [isChatHistoryCollapsed, setIsChatHistoryCollapsed] = useState(true);

  // Determine active item based on current route
  const getActiveItem = () => {
    if (location.pathname === '/') return 'Home';
    if (location.pathname === '/dashboard') return 'Dashboard';
    if (location.pathname === '/products') return 'Products';
    if (location.pathname === '/npd') return 'NPD Section';
    if (location.pathname === '/documentation') return 'Documentation';
    if (location.pathname === '/knowledge-base') return 'Knowledge Base';
    if (location.pathname === '/chat-history') return 'Chat History';
    if (location.pathname === '/chat') return 'New Chat';
    return '';
  };

  const activeItem = getActiveItem();

  // Top menu items (always accessible) - mapped to original sidebar
  const topMenuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', disabled: false },
    { icon: Package, label: 'Products', path: '/products', disabled: false },
    { icon: Layers, label: 'NPD Section', path: '/npd', disabled: false, badge: '5' },
    { icon: BookText, label: 'Documentation', path: '/documentation', disabled: false },
  ];

  // Agent mode items (disabled when agent mode is off)
  const agentModeItems = [
    { icon: MessageSquare, label: 'New Chat', path: '/chat', disabled: !isAgentMode },
    { icon: BookOpen, label: 'Knowledge Base', path: '/knowledge-base', disabled: !isAgentMode },
    { icon: History, label: 'Chat History', path: '/chat-history', disabled: !isAgentMode },
  ];

  return (
    <aside
      className={`
        h-full bg-gradient-to-b from-sidebar to-sidebar-2 text-sidebar-ink border-r border-black/20 flex flex-col 
        transition-all duration-300 ease-in-out shadow-lg
        ${isCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo/Brand Section */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-white/10 min-h-[64px]">
        {isCollapsed ? (
          <button
            onClick={toggleSidebar}
            className="w-full group relative flex items-center justify-center"
            aria-label="Expand Sidebar"
          >
            <div className="w-10 h-10 rounded-lg bg-gold-glow shadow-glow flex items-center justify-center transition-all">
              <span className="font-display text-[#2B1A12] font-bold text-lg group-hover:hidden">A</span>
              <ChevronRight size={20} className="text-[#2B1A12] hidden group-hover:block" />
            </div>
          </button>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gold-glow shadow-glow flex items-center justify-center">
                <span className="font-display text-[#2B1A12] font-bold text-sm">A</span>
              </div>
              <span className="font-display text-lg font-bold text-white">Aegis</span>
            </div>
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-md text-sidebar-ink/70 transition-all hover:bg-white/10 hover:text-white"
              aria-label="Collapse Sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          </>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {!isCollapsed && (
          <div className="px-3 pb-1 text-[10px] uppercase tracking-[0.16em] text-sidebar-ink/50">Workspace</div>
        )}
        {/* Top Menu Items */}
        {topMenuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeItem === item.label;
          
          return (
            <Link
              key={index}
              to={item.path}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
                ${isCollapsed ? 'justify-center' : 'justify-start'}
                ${isActive
                  ? 'bg-gold/15 text-gold shadow-[inset_3px_0_0_rgb(var(--c-gold))]'
                  : 'text-sidebar-ink/80 hover:bg-white/5 hover:text-white'}
                ${index === topMenuItems.length - 1 ? 'mb-4' : ''}
              `}
            >
              <Icon size={18} className={isActive ? 'text-gold' : 'text-sidebar-ink/70'} />
              <span className={`flex-1 text-left whitespace-nowrap ${isCollapsed ? 'hidden' : 'block'}`}>
                {item.label}
              </span>
              {item.badge && !isCollapsed && (
                <span className="px-1.5 py-0.5 bg-berry/20 text-berry text-[10px] font-bold rounded">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        {/* Divider */}
        <div className={`my-6 ${isCollapsed ? 'hidden' : 'block'}`}>
          <div className="border-t border-white/10"></div>
        </div>

        {/* Agent Mode Section - Collapsed View */}
        {isCollapsed && (
          <div className="space-y-1 mb-4 mt-6">
            {agentModeItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeItem === item.label && isAgentMode;
              
              return (
                <Link
                  key={index}
                  to={item.disabled ? '#' : item.path}
                  className={`
                    w-full flex items-center justify-center p-3 rounded-lg transition-all
                    ${item.disabled
                      ? 'text-sidebar-ink/30 cursor-not-allowed pointer-events-none'
                      : isActive
                      ? 'bg-gold/15 text-gold shadow-[inset_3px_0_0_rgb(var(--c-gold))]'
                      : 'text-sidebar-ink/80 hover:bg-white/5 hover:text-white'}
                  `}
                  onClick={(e) => item.disabled && e.preventDefault()}
                  title={item.label}
                >
                  <Icon 
                    size={18} 
                    className={item.disabled ? 'text-sidebar-ink/30' : isActive ? 'text-gold' : 'text-sidebar-ink/70'}
                  />
                </Link>
              );
            })}
          </div>
        )}

        {/* Agent Mode Section - Expanded View */}
        <div className={`${isCollapsed ? 'hidden' : 'block'} mb-4`}>
          <div className="px-3 pb-2 text-[10px] uppercase tracking-[0.16em] text-sidebar-ink/50">AI Agents</div>
          <div className="border border-gold/25 bg-white/[0.03] rounded-xl p-4">
            {/* Agent Mode Toggle Header */}
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/10">
              <span className="text-sm font-bold text-white">Agent Mode</span>
              <button
                onClick={() => setIsAgentMode(!isAgentMode)}
                className="relative"
                aria-label="Toggle Agent Mode"
              >
                <div className={`
                  w-9 h-5 rounded-full transition-all duration-300
                  ${isAgentMode ? 'bg-gold-glow' : 'bg-white/15'}
                  relative
                `}>
                  <div className={`
                    w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all duration-300
                    ${isAgentMode ? 'translate-x-4' : 'translate-x-0.5'}
                  `}></div>
                </div>
              </button>
            </div>

            {/* Agent Mode Menu Items */}
            <div className="space-y-1">
              {agentModeItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeItem === item.label && isAgentMode;
                
                return (
                  <Link
                    key={index}
                    to={item.disabled ? '#' : item.path}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
                      ${item.disabled
                        ? 'text-sidebar-ink/30 cursor-not-allowed pointer-events-none'
                        : isActive
                        ? 'bg-gold/15 text-gold shadow-[inset_3px_0_0_rgb(var(--c-gold))]'
                        : 'text-sidebar-ink/80 hover:bg-white/5 hover:text-white'}
                    `}
                    onClick={(e) => item.disabled && e.preventDefault()}
                  >
                    <Icon 
                      size={18} 
                      className={item.disabled ? 'text-sidebar-ink/30' : isActive ? 'text-gold' : 'text-sidebar-ink/70'}
                    />
                    <span className="flex-1 text-left whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                );
              })}

              {/* Chat History Preview (only visible when agent mode is on) */}
              {isAgentMode && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <button
                    onClick={() => setIsChatHistoryCollapsed(!isChatHistoryCollapsed)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-sidebar-ink/80 hover:bg-white/5 hover:text-white rounded transition-colors mb-1"
                  >
                    <span>Recent Chats</span>
                    {isChatHistoryCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                  </button>
                  {!isChatHistoryCollapsed && (
                    <div className="px-3 py-6 text-center">
                      <History className="w-8 h-8 mx-auto mb-2 text-sidebar-ink/30" />
                      <p className="text-xs text-sidebar-ink/60 font-medium">No chat history</p>
                      <p className="text-xs text-sidebar-ink/50 mt-1">Start a conversation to see your history</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Footer Section - User Profile with Settings */}
      <div className="p-3 border-t border-white/10">
        <div className={`
          w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer
          ${isCollapsed ? 'justify-center' : 'justify-between'}
        `}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gold-glow flex items-center justify-center text-[#2B1A12] text-xs font-bold shrink-0">
              HN
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white truncate">John Nelson</div>
                <div className="text-xs text-sidebar-ink/60">Admin Manager</div>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button className="p-1.5 rounded-md hover:bg-white/10 transition-colors" aria-label="Settings">
                <Settings size={16} className="text-sidebar-ink/70" />
              </button>
            </div>
          )}
        </div>
        {isCollapsed && (
          <div className="flex justify-center mt-2">
            <ThemeToggle />
          </div>
        )}
      </div>
    </aside>
  );
};

export default NewSidebar;
