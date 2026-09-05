import { Platform, Share } from "react-native";
import { Opportunity } from "@/opportunity/domain/Opportunity";

export const shareOpportunity = async (opportunity: Opportunity) => {
  try {
    const message = `${opportunity.title}\n\n${opportunity.description}\n\nOrganization: ${opportunity.profiles_organizations?.org_name}`;

    // TODO: Replace with actual deep link URL when configured
    const url = `https://goandgospel.com/opportunity/${opportunity.id}`;

    const result = await Share.share(
      Platform.OS === "ios"
        ? {
            message,
            url,
          }
        : {
            message: `${message}\n\n${url}`,
          }
    );

    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        return { success: true, activityType: result.activityType };
      } else {
        return { success: true };
      }
    } else if (result.action === Share.dismissedAction) {
      return { success: false, dismissed: true };
    }
  } catch (error) {
    console.error("Error sharing opportunity:", error);
    return { success: false, error };
  }
};
