import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { TrendingUp, Menu, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import NotificationMenu from "@/components/notification-menu";
import ProfileEditModal from "@/components/profile-edit-modal";

interface HeaderProps {
  currentPage: string;
  sidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

export default function Header({ currentPage, sidebarOpen, onSidebarToggle }: HeaderProps) {
  const { user } = useAuth();
  const typedUser = user as User | undefined;
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleProfileClick = () => {
    setProfileModalOpen(true);
  };

  const navigationItems = [
    { href: "/dashboard", label: "Trade Section" },
    { href: "/strategies", label: "Strategies" },
    { href: "/paper-trading", label: "Paper Trading" },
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
          
          {/* Notification Menu */}
          <NotificationMenu />
          
          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 h-auto p-2">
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
                <span className="text-sm font-medium text-slate-700 hidden md:block">
                  {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'User'}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium text-slate-900">
                  {typedUser?.firstName && typedUser?.lastName 
                    ? `${typedUser.firstName} ${typedUser.lastName}`
                    : typedUser?.firstName || 'User'
                  }
                </p>
                <p className="text-xs text-slate-500">
                  {typedUser?.email || 'No email'}
                </p>
              </div>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleProfileClick}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Profile Settings
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => window.location.href = '/broker-integration'}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Broker Setup
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Profile Edit Modal */}
        <ProfileEditModal 
          open={profileModalOpen} 
          onOpenChange={setProfileModalOpen} 
        />
      </div>
    </header>
  );
}