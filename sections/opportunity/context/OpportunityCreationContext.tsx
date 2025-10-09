import { createContext, useContext } from "react";
import { UseFormReturn } from "react-hook-form";
import { OpportunityCreationForm } from "../domain/OpportunityCreationForm";

type OpportunityCreationContextType = {
  form: UseFormReturn<OpportunityCreationForm>;
  onSubmit: () => void;
};

interface OpportunityCreationProviderProps extends OpportunityCreationContextType {
  children: React.ReactNode;
}

const OpportunityCreationContext = createContext<OpportunityCreationContextType>({
  form: {} as UseFormReturn<OpportunityCreationForm>,
  onSubmit: async () => {},
});

export const useOpportunityCreationContext = () => useContext(OpportunityCreationContext);

export const OpportunityCreationProvider: React.FC<OpportunityCreationProviderProps> = ({
  children,
  form,
  onSubmit,
}) => {
  return (
    <OpportunityCreationContext.Provider value={{ form, onSubmit }}>
      {children}
    </OpportunityCreationContext.Provider>
  );
};


