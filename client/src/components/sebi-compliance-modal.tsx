import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, Scale, TrendingDown } from "lucide-react";

interface SebiComplianceModalProps {
  open: boolean;
  onAccept: () => void;
}

export default function SebiComplianceModal({ open, onAccept }: SebiComplianceModalProps) {
  const [isAccepted, setIsAccepted] = useState(false);

  const handleAccept = () => {
    if (isAccepted) {
      onAccept();
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}} modal>
      <DialogContent className="modern-card max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <div className="flex items-center space-x-3 mb-2">
            <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-2">
              <Scale className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground">
                Risk Disclosures on Derivatives
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Mandatory SEBI Compliance Notice
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Warning Banner */}
          <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 border-l-4 border-red-500 p-4 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-800 dark:text-red-300 mb-2">
                  Important Trading Risk Notice
                </h3>
                <p className="text-sm text-red-700 dark:text-red-400 leading-relaxed">
                  Please carefully read the following SEBI mandated risk disclosures before proceeding with derivatives trading.
                </p>
              </div>
            </div>
          </div>

          {/* Risk Statistics */}
          <div className="space-y-4">
            {/* Loss Statistics */}
            <div className="bg-gradient-to-r from-amber-50 to-red-50 dark:from-amber-950/20 dark:to-red-950/20 rounded-lg p-4 border border-amber-200 dark:border-amber-800/30">
              <div className="flex items-start space-x-3 mb-3">
                <div className="bg-amber-100 dark:bg-amber-900/30 rounded-lg p-2 flex-shrink-0">
                  <TrendingDown className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-amber-800 dark:text-amber-300">
                    Individual Trader Loss Statistics
                  </h4>
                </div>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-3 border-l-2 border-red-400">
                  <p className="font-medium text-red-800 dark:text-red-300 mb-1">
                    90% Loss Rate
                  </p>
                  <p className="text-red-700 dark:text-red-400">
                    <strong>9 out of 10 individual traders</strong> in equity Futures and Options Segment, incurred net losses.
                  </p>
                </div>

                <div className="bg-orange-50 dark:bg-orange-950/30 rounded-lg p-3 border-l-2 border-orange-400">
                  <p className="font-medium text-orange-800 dark:text-orange-300 mb-1">
                    Average Loss Amount
                  </p>
                  <p className="text-orange-700 dark:text-orange-400">
                    On an average, loss makers registered net trading loss close to <strong>₹50,000</strong>.
                  </p>
                </div>

                <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-3 border-l-2 border-purple-400">
                  <p className="font-medium text-purple-800 dark:text-purple-300 mb-1">
                    Additional Transaction Costs
                  </p>
                  <p className="text-purple-700 dark:text-purple-400">
                    Over and above the net trading losses incurred, loss makers expended an additional <strong>28% of net trading losses</strong> as transaction costs.
                  </p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 border-l-2 border-blue-400">
                  <p className="font-medium text-blue-800 dark:text-blue-300 mb-1">
                    Profit Makers' Costs
                  </p>
                  <p className="text-blue-700 dark:text-blue-400">
                    Those making net trading profits, incurred between <strong>15% to 50% of such profits</strong> as transaction cost.
                  </p>
                </div>
              </div>
            </div>

            {/* Source Information */}
            <div className="bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <h4 className="font-medium text-slate-800 dark:text-slate-300 mb-2">
                Data Source
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Source:</strong> SEBI study dated January 25, 2023 on "Analysis of Profit and Loss of Individual Traders dealing in equity Futures and Options (F&O) Segment", wherein Aggregate Level findings are based on annual Profit/Loss incurred by individual traders in equity F&O during FY 2021-22.
              </p>
            </div>
          </div>

          {/* Acceptance Section */}
          <div className="border-t pt-6">
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-900 dark:to-gray-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="sebi-acceptance"
                  checked={isAccepted}
                  onCheckedChange={(checked) => setIsAccepted(checked === true)}
                  className="mt-1"
                  data-testid="checkbox-sebi-acceptance"
                />
                <label 
                  htmlFor="sebi-acceptance" 
                  className="text-sm font-medium text-foreground cursor-pointer leading-relaxed"
                >
                  I acknowledge that I have read and understood the risk disclosures above. I accept all the terms & conditions and understand the risks associated with derivatives trading.
                </label>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button 
                  onClick={handleAccept}
                  disabled={!isAccepted}
                  className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  size="lg"
                  data-testid="button-accept-terms"
                >
                  I Accept and Continue
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}