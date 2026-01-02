import { createContext, useContext } from "react";
import { AuthGateScenario } from "../hooks/useAuthGate";
import { Opportunity } from "@/opportunity/domain/Opportunity";

type ModalType = "auth" | "help" | "auth-gate" | "application";

interface ModalContextType {
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  openAuthGate: (scenario: AuthGateScenario) => void;
  openApplicationModal: (opportunity: Opportunity) => void;
}

export const ModalContext = createContext<ModalContextType>({
  openModal: () => {},
  closeModal: () => {},
  openAuthGate: () => {},
  openApplicationModal: () => {},
});

export const useModal = () => useContext(ModalContext);
