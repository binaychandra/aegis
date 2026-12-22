import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import NewSidebar from './NewSidebar';
import ChatArea from '../components/chat/ChatArea';
import KnowledgeBasePage from '../pages/KnowledgeBasePage';
import ProductsPage from '../pages/ProductsPage';
import NPDPage from '../pages/NPDPage';
import LandingPage from '../pages/LandingPage';
import DashboardPage from '../pages/DashboardPage';
import ChatHistoryPage from '../pages/ChatHistoryPage';
import DocumentationPage from '../pages/DocumentationPage';
import { PanelLeftOpen } from 'lucide-react';

const Layout: React.FC = () => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true); // Default to collapsed
    const location = useLocation();

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    // Determine which content to display based on route
    const renderContent = () => {
        switch (location.pathname) {
            case '/knowledge-base':
                return <KnowledgeBasePage />;
            case '/products':
                return <ProductsPage />;
            case '/npd':
                return <NPDPage />;
            case '/chat':
                return <ChatArea />;
            case '/chat-history':
                return <ChatHistoryPage />;
            case '/dashboard':
                return <DashboardPage />;
            case '/documentation':
                return <DocumentationPage />;
            case '/':
            default:
                return <LandingPage />;
        }
    };

    return (
        <div className="flex w-full h-full bg-canvas overflow-hidden">
            <NewSidebar
                isCollapsed={isSidebarCollapsed}
                toggleSidebar={toggleSidebar}
            />

            <main className="flex flex-col flex-1 h-full relative overflow-y-auto">
                {renderContent()}
            </main>
        </div>
    );
};

export default Layout;
