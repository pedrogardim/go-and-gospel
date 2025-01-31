import React, { createContext, useContext, useState, useCallback } from "react";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";

import AuthModal from "../components/AuthModal";
import HelpModal from "@/user/components/HelpModal";

type ModalType = "auth" | "help";

const ModalContext = createContext({
  openModal: (modal: ModalType) => {},
  closeModal: () => {},
});

export const useModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }: { children: React.ReactElement }) => {
  const [modal, setModal] = useState<null | ModalType>(null);

  const openModal = useCallback(setModal, [setModal]);

  const closeModal = useCallback(() => {
    setModal(null);
  }, [setModal]);

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      <BottomSheetModalProvider>
        {children}
        <AuthModal open={modal === "auth"} onClose={closeModal} />
        <HelpModal open={modal === "help"} onClose={closeModal} setOpen={() => setModal("auth")} />
      </BottomSheetModalProvider>
    </ModalContext.Provider>
  );
};
