import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  Building2, 
  TrendingUp, 
  Coins, 
  Bitcoin, 
  Fuel,
  Code,
  Bot,
  History,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  selectedIndex: string;
  onIndexSelect: (index: string) => void;
  selectedBroker: string;
  onBrokerSelect: (broker: string) => void;
  onShowPineScriptEditor: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const indexes = [
  { id: "NIFTY50", name: "NIFTY 50", icon: BarChart3 },
  { id: "BANKNIFTY", name: "BANKNIFTY", icon: Building2 },
  { id: "SENSEX", name: "SENSEX", icon: TrendingUp },
  { id: "GOLD", name: "GOLD", icon: Coins },
  { id: "BITCOIN", name: "BITCOIN", icon: Bitcoin },
  { id: "CRUDEOIL", name: "CRUDE OIL", icon: Fuel },
];

export default function Sidebar({
  selectedIndex,
  onIndexSelect,
  selectedBroker,
  onBrokerSelect,
  onShowPineScriptEditor,
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 overflow-y-auto z-50 transition-transform duration-300",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-6">
          {/* Close button for mobile */}
          <div className="flex justify-end lg:hidden mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Broker Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-3">Select Broker</label>
            <Select value={selectedBroker} onValueChange={onBrokerSelect}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dhan">Dhan</SelectItem>
                <SelectItem value="groww">Groww</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Index Selection */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-slate-700 mb-3">Select Index</h3>
            <div className="space-y-2">
              {indexes.map((index) => {
                const Icon = index.icon;
                const isSelected = selectedIndex === index.id;
                return (
                  <Button
                    key={index.id}
                    variant={isSelected ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start",
                      isSelected 
                        ? "bg-green-500 hover:bg-green-600 text-white" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}
                    onClick={() => onIndexSelect(index.id)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {index.name}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-slate-700 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-700 hover:bg-slate-100"
                onClick={onShowPineScriptEditor}
              >
                <Code className="mr-2 h-4 w-4" />
                Pine Script Editor
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-700 hover:bg-slate-100"
              >
                <Bot className="mr-2 h-4 w-4" />
                Auto Trading
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-700 hover:bg-slate-100"
              >
                <History className="mr-2 h-4 w-4" />
                Trade History
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
