import React from 'react';
import { History, MessageSquare } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';

const ChatHistoryPage: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-canvas">
      <PageHeader eyebrow="Conversations" title="Chat History" icon={History} />
      <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="max-w-md text-center">
        {/* Icon */}
        <div className="mb-6 relative">
          <div className="w-24 h-24 mx-auto rounded-full bg-gold/10 flex items-center justify-center shadow-glow">
            <History className="w-12 h-12 text-caramel" strokeWidth={1.5} />
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-surface shadow-card border border-line flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-muted/70" />
          </div>
        </div>

        {/* Heading */}
        <h2 className="font-display text-2xl font-bold text-ink mb-3">
          No Chat History
        </h2>

        {/* Description */}
        <p className="text-muted mb-6 leading-relaxed">
          You haven't started any conversations yet. Begin a new chat to see your conversation history here.
        </p>

        {/* Helpful tip */}
        <div className="card card-hover p-4 text-left">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-gold-glow flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[#2B1A12] text-xs font-bold">?</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink mb-1">
                Get Started
              </p>
              <p className="text-xs text-muted leading-relaxed">
                Enable Agent Mode and click "New Chat" to start your first conversation with the AI assistant.
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default ChatHistoryPage;
