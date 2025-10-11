import { PermissionsScreen } from "@/profiling/components/PermissionsScreen";

interface PermissionsStepProps {
  onFinish: () => void;
  isLoading?: boolean;
}

export const PermissionsStep = ({ onFinish, isLoading }: PermissionsStepProps) => {
  return <PermissionsScreen profileType="volunteer" onFinish={onFinish} isLoading={isLoading} />;
};
