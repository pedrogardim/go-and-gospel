import * as Linking from "expo-linking";
import { Platform, Alert } from "react-native";
import Constants from "expo-constants";

type SupportRole = "volunteer" | "organization";

interface OpenWhatsAppSupportParams {
  role: SupportRole;
  userId?: string;
  screen?: string;
}

const APP_NAME = Constants.expoConfig?.name || "Go&Gospel";

/**
 * Abre WhatsApp con mensaje prellenada para soporte
 * @param role - Tipo de perfil del usuario (volunteer/organization)
 * @param userId - ID del usuario (opcional)
 * @param screen - Nombre de la pantalla/tela de origen (opcional)
 */
export const openWhatsAppSupport = async ({
  role,
  userId,
  screen,
}: OpenWhatsAppSupportParams): Promise<void> => {
  const phoneNumber = process.env.EXPO_PUBLIC_SUPPORT_WHATSAPP_PHONE;

  if (!phoneNumber) {
    Alert.alert(
      "Erro de configuração",
      "Número de WhatsApp não configurado. Entre em contato com o administrador."
    );
    return;
  }

  // Formato: perfil (voluntário/organização), userId, tela de origem, timestamp
  const profileLabel = role === "volunteer" ? "Voluntário" : "Organização";
  const userIdText = userId ? `\nID: ${userId}` : "";
  const screenText = screen ? `\nTela: ${screen}` : "";
  const timestamp = new Date().toLocaleString("pt-BR");

  const message = `Olá! Preciso de ajuda com o ${APP_NAME}

Perfil: ${profileLabel}${userIdText}${screenText}
Data/Hora: ${timestamp}`;

  // URL encode da mensagem
  const encodedMessage = encodeURIComponent(message);

  // Formato wa.me: https://wa.me/<numero>?text=<mensagem>
  // O número deve estar em formato E.164 sem o símbolo +
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  try {
    // En web, abrir en nueva pestaña
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.open(whatsappUrl, "_blank");
      }
      return;
    }

    // En mobile, abrir WhatsApp
    await Linking.openURL(whatsappUrl);
  } catch (error) {
    console.error("Erro ao abrir WhatsApp:", error);
  }
};
