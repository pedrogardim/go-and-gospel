import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text as RNText } from "react-native";
import { Text } from "@/common/components/ui";
import { useDevUserMock, DevUserType } from "@/common/hooks/dev/useDevUserMock";
import { UserType } from "@/user/domain/User";

/**
 * Development-only component for switching between user types.
 * Only visible in __DEV__ mode.
 */
export const DevUserSwitcher = () => {
  const {
    switchUserType,
    getCurrentMockType,
    currentUserType,
    toggleMockIsOwner,
    mockIsOwner,
    isLoading,
    error,
  } = useDevUserMock();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeMock, setActiveMock] = useState<DevUserType | null>(null);

  useEffect(() => {
    loadCurrentMock();
  }, []);

  const loadCurrentMock = async () => {
    const mockType = await getCurrentMockType();
    setActiveMock(mockType);
  };

  const handleSwitch = async (type: DevUserType) => {
    try {
      await switchUserType(type);
      setActiveMock(type);
    } catch (err) {
      // Error is already handled in the hook and displayed via error state
      console.error("Failed to switch user type:", err);
    }
  };

  const handleToggleOwner = async () => {
    if (mockIsOwner === null) {
      await toggleMockIsOwner(true);
    } else if (mockIsOwner === true) {
      await toggleMockIsOwner(false);
    } else {
      await toggleMockIsOwner(null);
    }
  };

  // Only render in development mode
  if (!__DEV__) {
    return null;
  }

  const userTypes: { label: string; value: DevUserType }[] = [
    { label: "👤 Visitor", value: "visitor" },
    { label: "🙋 Volunteer", value: UserType.Volunteer },
    { label: "🏢 Organization", value: UserType.Organization },
  ];

  const getCurrentLabel = () => {
    if (activeMock === "visitor") return "👤";
    if (activeMock === UserType.Volunteer) return "🙋";
    if (activeMock === UserType.Organization) return "🏢";

    // Fallback to actual user type
    if (currentUserType === UserType.Volunteer) return "🙋";
    if (currentUserType === UserType.Organization) return "🏢";
    return "👤";
  };

  return (
    <View className="absolute bottom-1/2 right-5 z-[9999]">
      {!isExpanded ? (
        <TouchableOpacity
          className="bg-[#FF6B6B] w-14 h-14 rounded-full justify-center items-center shadow-lg"
          onPress={() => setIsExpanded(true)}
          activeOpacity={0.8}
        >
          <RNText className="text-2xl">{getCurrentLabel()}</RNText>
          <RNText className="text-[8px] font-bold text-white -mt-1">DEV</RNText>
        </TouchableOpacity>
      ) : (
        <View className="bg-white rounded-xl p-4 min-w-[220px] shadow-2xl">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-sm font-bold text-gray-800">Dev User Switcher</Text>
            <TouchableOpacity onPress={() => setIsExpanded(false)}>
              <RNText className="text-xl text-gray-600 p-1">✕</RNText>
            </TouchableOpacity>
          </View>

          <View className="gap-2">
            {userTypes.map((type) => (
              <TouchableOpacity
                key={type.value}
                className={`bg-gray-100 p-3 rounded-lg border-2 ${
                  activeMock === type.value ? "bg-blue-50 border-blue-500" : "border-transparent"
                }`}
                onPress={() => handleSwitch(type.value)}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <Text
                  className={`text-sm ${
                    activeMock === type.value
                      ? "text-blue-500 font-bold"
                      : "text-gray-800 font-medium"
                  }`}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Owner Toggle */}
          <View className="mt-3 pt-3 border-t border-gray-200">
            <Text className="text-xs text-gray-600 mb-2 font-medium">Opportunity View:</Text>
            <TouchableOpacity
              className={`p-3 rounded-lg border-2 ${
                mockIsOwner === null
                  ? "bg-gray-100 border-transparent"
                  : mockIsOwner
                  ? "bg-purple-50 border-purple-500"
                  : "bg-amber-50 border-amber-500"
              }`}
              onPress={handleToggleOwner}
              activeOpacity={0.7}
              disabled={isLoading}
            >
              <Text
                className={`text-sm text-center ${
                  mockIsOwner === null
                    ? "text-gray-600 font-medium"
                    : mockIsOwner
                    ? "text-purple-600 font-bold"
                    : "text-amber-600 font-bold"
                }`}
              >
                {mockIsOwner === null
                  ? "🔄 Auto (Normal)"
                  : mockIsOwner
                  ? "👑 Force Owner View"
                  : "👤 Force Volunteer View"}
              </Text>
            </TouchableOpacity>
          </View>

          {isLoading && (
            <Text className="mt-2 text-xs text-orange-500 text-center font-semibold">
              ⏳ Updating...
            </Text>
          )}

          {error && (
            <Text className="mt-2 text-xs text-red-500 text-center font-semibold">
              ⚠️ {error}
            </Text>
          )}

          <Text className="mt-3 text-[11px] text-gray-400 text-center">
            User: {currentUserType || "None"}
          </Text>
        </View>
      )}
    </View>
  );
};
