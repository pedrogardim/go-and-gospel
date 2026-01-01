import { createContext, useContext } from "react";
import { AuthGateScenario } from "../hooks/useAuthGate";

type ModalType = "auth" | "help" | "auth-gate";

interface ModalContextType {
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  openAuthGate: (scenario: AuthGateScenario) => void;
}

export const ModalContext = createContext<ModalContextType>({
  openModal: () => {},
  closeModal: () => {},
  openAuthGate: () => {},
});

export const useModal = () => useContext(ModalContext);
