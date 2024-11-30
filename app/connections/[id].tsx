import { useLocalSearchParams } from "expo-router";

import { Container, Text } from "@/components";
import { Chat } from "@/chat/components/Chat";
import { ChatHeader } from "@/chat/components/ChatHeader";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Connection() {
  const { bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const connectionId = parseInt(id as string);

  return (
    <Container className="p-0" avoidKeyboard={false} edges={["top"]}>
      <ChatHeader id={connectionId} />
      <Chat channelId={connectionId} />
      <View className="bg-white" style={{ height: bottom }} />
    </Container>
  );
}
