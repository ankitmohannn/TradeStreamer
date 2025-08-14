import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";

export function useSebiCompliance() {
  const { isAuthenticated, user } = useAuth();
  const typedUser = user as User | undefined;
  const [hasAcceptedSebi, setHasAcceptedSebi] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);

  // Check if user has previously accepted SEBI terms
  useEffect(() => {
    if (isAuthenticated && typedUser) {
      const storageKey = `sebi_accepted_${typedUser.id}`;
      const hasAccepted = localStorage.getItem(storageKey) === 'true';
      setHasAcceptedSebi(hasAccepted);
      setShowModal(!hasAccepted);
    }
  }, [isAuthenticated, typedUser]);

  const handleSebiAcceptance = () => {
    if (typedUser) {
      const storageKey = `sebi_accepted_${typedUser.id}`;
      localStorage.setItem(storageKey, 'true');
      setHasAcceptedSebi(true);
      setShowModal(false);
    }
  };

  return {
    hasAcceptedSebi,
    showModal,
    handleSebiAcceptance,
  };
}