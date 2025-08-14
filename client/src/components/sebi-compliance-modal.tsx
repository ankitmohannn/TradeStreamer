import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Scale } from "lucide-react";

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
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto p-8">
        <DialogHeader className="text-center mb-8">
          <div className="mx-auto mb-4">
            <Scale className="h-12 w-12 text-gray-600 dark:text-gray-400 mx-auto" />
          </div>
          <DialogTitle className="text-2xl font-bold text-foreground mb-2">
            Risk Disclosures on Derivatives
          </DialogTitle>
          <p className="text-muted-foreground">
            Mandatory SEBI Compliance Notice
          </p>
        </DialogHeader>

        <div className="space-y-8 text-center">
          {/* Main Statistics */}
          <div className="space-y-6">
            <div className="border-l-4 border-gray-400 dark:border-gray-600 pl-6 text-left">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                9 out of 10 individual traders
              </h3>
              <p className="text-muted-foreground">
                in equity Futures and Options Segment, incurred net losses.
              </p>
            </div>

            <div className="border-l-4 border-gray-400 dark:border-gray-600 pl-6 text-left">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Average loss close to ₹50,000
              </h3>
              <p className="text-muted-foreground">
                On an average, loss makers registered net trading loss close to ₹50,000.
              </p>
            </div>

            <div className="border-l-4 border-gray-400 dark:border-gray-600 pl-6 text-left">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Additional 28% transaction costs
              </h3>
              <p className="text-muted-foreground">
                Over and above the net trading losses incurred, loss makers expended an additional 28% of net trading losses as transaction costs.
              </p>
            </div>

            <div className="border-l-4 border-gray-400 dark:border-gray-600 pl-6 text-left">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Profit makers pay 15% to 50% as costs
              </h3>
              <p className="text-muted-foreground">
                Those making net trading profits, incurred between 15% to 50% of such profits as transaction cost.
              </p>
            </div>
          </div>

          {/* Source */}
          <div className="pt-6 border-t">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Source:</strong> SEBI study dated January 25, 2023 on "Analysis of Profit and Loss of Individual Traders dealing in equity Futures and Options (F&O) Segment", wherein Aggregate Level findings are based on annual Profit/Loss incurred by individual traders in equity F&O during FY 2021-22.
            </p>
          </div>

          {/* Acceptance */}
          <div className="pt-6 border-t space-y-4">
            <div className="flex items-start space-x-3 text-left">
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
                I accept all the terms & conditions
              </label>
            </div>

            <Button 
              onClick={handleAccept}
              disabled={!isAccepted}
              className="w-full disabled:opacity-50 disabled:cursor-not-allowed"
              size="lg"
              data-testid="button-accept-terms"
            >
              I Accept and Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}