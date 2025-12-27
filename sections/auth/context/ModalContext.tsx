import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useSegments } from "expo-router";

import AuthGateModal from "../components/AuthGateModal";
import HelpModal from "@/user/components/HelpModal";
import { useAuthGate } from "../hooks/useAuthGate";
import { AuthGateScenario } from "../hooks/useAuthGate";

type ModalType = "auth" | "help" | "auth-gate";

interface AuthGateModalState {
  open: boolean;
  scenario: AuthGateScenario | null;
}

const ModalContext = createContext({
  openModal: (modal: ModalType) => {},
  closeModal: () => {},
  openAuthGate: (scenario: AuthGateScenario) => {},
});

export const useModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }: { children: React.ReactElement }) => {
  const [modal, setModal] = useState<null | ModalType>(null);
  const [authGateModal, setAuthGateModal] = useState<AuthGateModalState>({
    open: false,
    scenario: null,
  });
  const authGate = useAuthGate();
  const segments = useSegments();

  const openModal = useCallback(
    (modalType: ModalType) => {
      if (modalType === "auth-gate" || modalType === "auth") {
        // For protected-route scenario, save current route and show modal
        // "auth" is now deprecated, redirect to auth-gate
        const currentRoute = segments.length > 0 ? `/${segments.join("/")}` : "/(main)";
        authGate.saveIntendedRoute(currentRoute);
        setAuthGateModal({ open: true, scenario: "protected-route" });
      } else {
        setModal(modalType);
      }
    },
    [setModal, segments, authGate]
  );

  const closeModal = useCallback(() => {
    setModal(null);
  }, [setModal]);

  const openAuthGate = useCallback(
    (scenario: AuthGateScenario) => {
      // Save current route if protected-route scenario
      if (scenario === "protected-route") {
        const currentRoute = segments.length > 0 ? `/${segments.join("/")}` : "/(main)";
        authGate.saveIntendedRoute(currentRoute);
      }
      setAuthGateModal({ open: true, scenario });
    },
    [setAuthGateModal, segments, authGate]
  );

  const closeAuthGate = useCallback(() => {
    setAuthGateModal({ open: false, scenario: null });
    // Mark first visit as shown if it was first-visit scenario
    if (authGateModal.scenario === "first-visit") {
      authGate.markFirstVisitShown();
    }
  }, [setAuthGateModal, authGateModal.scenario, authGate]);

  const handleAuthGateSignup = useCallback(() => {
    // Intended route is already saved by openAuthGate/openModal
  }, []);

  const handleAuthGateLogin = useCallback(() => {
    // Intended route is already saved by openAuthGate/openModal
  }, []);

  const handleContinueAsVisitor = useCallback(async () => {
    await authGate.markFirstVisitShown();
  }, [authGate]);

  // Show modal automatically when shouldShowModal changes (first visit scenario)
  useEffect(() => {
    if (authGate.shouldShowModal && authGate.scenario === "first-visit") {
      setAuthGateModal({ open: true, scenario: "first-visit" });
    }
  }, [authGate.shouldShowModal, authGate.scenario]);

  return (
    <ModalContext.Provider value={{ openModal, closeModal, openAuthGate }}>
      <BottomSheetModalProvider>
        {children}
        <AuthGateModal
          open={authGateModal.open}
          scenario={authGateModal.scenario}
          onClose={closeAuthGate}
          onSignup={handleAuthGateSignup}
          onLogin={handleAuthGateLogin}
          onContinueAsVisitor={
            authGateModal.scenario === "first-visit" ? handleContinueAsVisitor : undefined
          }
        />
        <HelpModal open={modal === "help"} onClose={closeModal} setOpen={() => openModal("help")} />
      </BottomSheetModalProvider>
    </ModalContext.Provider>
  );
};
