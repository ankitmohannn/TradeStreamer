import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { TrendingUp, Menu } from "lucide-react";

interface HeaderProps {
  currentPage: string;
  sidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

export default function Header({ currentPage, sidebarOpen, onSidebarToggle }: HeaderProps) {
  const { user } = useAuth();
  const typedUser = user as User | undefined;

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const navigationItems = [
    { href: "/", label: "Home" },
    { href: "/dashboard", label: "Trade Section" },
    { href: "/strategies", label: "Strategies" },
    { href: "/analytics", label: "Analytics" },
    { href: "/trade-history", label: "Trade History" },
    { href: "/broker-integration", label: "Broker Setup" },
  ];

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {onSidebarToggle && (
            <button
              onClick={onSidebarToggle}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <a href="/" className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <h1 className="ml-2 text-xl font-bold text-slate-900">Trade2Options</h1>
          </a>
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex space-x-6">
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`pb-2 transition duration-200 ${
                    currentPage === item.href
                      ? "text-slate-900 font-medium border-b-2 border-green-500"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-slate-100 rounded-lg px-3 py-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-slate-700">Live</span>
          </div>
          <div className="flex items-center space-x-3">
            {typedUser?.profileImageUrl ? (
              <img 
                src={typedUser.profileImageUrl} 
                alt="Profile" 
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                <span className="text-slate-600 text-sm font-medium">
                  {typedUser?.firstName?.[0] || typedUser?.email?.[0] || 'U'}
                </span>
              </div>
            )}
            <span className="text-sm font-medium text-slate-700">
              {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'User'}
            </span>
            <button 
              onClick={handleLogout}
              className="text-slate-600 hover:text-slate-900 transition duration-200 p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}