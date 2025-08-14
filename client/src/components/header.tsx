import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { TrendingUp, Menu, ChevronDown, User as UserIcon, Settings, LogOut, Crown, FileText, Shield } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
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
    { href: "/news", label: "News" },
    { href: "/analytics", label: "Analytics" },
    { href: "/trade-history", label: "Trade History" },
    { href: "/broker-integration", label: "Broker Setup" },
  ];

  return (
    <header className="bg-background/80 backdrop-blur-lg border-b border-border px-6 py-4 modern-card shadow-modern transition-smooth">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {onSidebarToggle && (
            <button
              onClick={onSidebarToggle}
              className="lg:hidden p-2 rounded-lg hover:bg-accent modern-card hover-lift transition-smooth"
            >
              <Menu className="h-5 w-5 text-foreground" />
            </button>
          )}
          <a href="/" className="flex items-center cursor-pointer hover:opacity-80 transition-smooth hover-lift">
            <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-modern">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <h1 className="ml-3 text-xl font-bold text-gradient">Trade2Options</h1>
          </a>
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex space-x-6">
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`pb-2 px-3 py-1 rounded-lg transition-smooth hover-lift ${
                    currentPage === item.href
                      ? "text-primary font-medium bg-gradient-to-r from-primary/10 to-secondary/10 border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 gradient-success rounded-xl px-4 py-2 glass modern-card shadow-modern">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-white">Live</span>
          </div>
          
          {/* Theme Toggle */}
          <ThemeToggle />
          
          {/* Notification Menu */}
          <NotificationMenu />
          
          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 h-auto p-2 modern-card hover-lift transition-smooth">
                {typedUser?.profileImageUrl ? (
                  <img 
                    src={typedUser.profileImageUrl} 
                    alt="Profile" 
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20"
                  />
                ) : (
                  <div className="w-9 h-9 gradient-primary rounded-full flex items-center justify-center shadow-modern">
                    <span className="text-white text-sm font-semibold">
                      {typedUser?.firstName?.[0] || typedUser?.email?.[0] || 'U'}
                    </span>
                  </div>
                )}
                <span className="text-sm font-medium text-foreground hidden md:block">
                  {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'User'}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-56 modern-card border-0 shadow-modern">
              <div className="px-3 py-2 gradient-surface rounded-lg m-1">
                <p className="text-sm font-semibold text-foreground">
                  {typedUser?.firstName && typedUser?.lastName 
                    ? `${typedUser.firstName} ${typedUser.lastName}`
                    : typedUser?.firstName || 'User'
                  }
                </p>
                <p className="text-xs text-muted-foreground">
                  {typedUser?.email || 'No email'}
                </p>
              </div>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleProfileClick} className="cursor-pointer transition-smooth hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-950 dark:hover:to-purple-950">
                <UserIcon className="w-4 h-4 mr-2" />
                Profile Settings
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => window.location.href = '/broker-integration'} className="cursor-pointer transition-smooth hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-950 dark:hover:to-purple-950">
                <Settings className="w-4 h-4 mr-2" />
                Broker Setup
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => window.location.href = '/subscription'} className="cursor-pointer transition-smooth hover:bg-gradient-to-r hover:from-purple-50 hover:to-yellow-50 dark:hover:from-purple-950 dark:hover:to-yellow-950">
                <Crown className="w-4 h-4 mr-2" />
                Subscription Plans
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={() => window.location.href = '/terms'} className="cursor-pointer transition-smooth hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-950 dark:hover:to-indigo-950">
                <FileText className="w-4 h-4 mr-2" />
                Terms & Conditions
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => window.location.href = '/privacy'} className="cursor-pointer transition-smooth hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 dark:hover:from-emerald-950 dark:hover:to-teal-950">
                <Shield className="w-4 h-4 mr-2" />
                Privacy Policy
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer transition-smooth hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 dark:hover:from-red-950 dark:hover:to-pink-950">
                <LogOut className="w-4 h-4 mr-2" />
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