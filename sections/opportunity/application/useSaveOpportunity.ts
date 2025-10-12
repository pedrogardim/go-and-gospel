import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SAVED_OPPORTUNITIES_KEY = "@saved_opportunities";

export const useSaveOpportunity = (opportunityId: string) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkIfSaved();
  }, [opportunityId]);

  const checkIfSaved = async () => {
    try {
      const saved = await AsyncStorage.getItem(SAVED_OPPORTUNITIES_KEY);
      const savedList: string[] = saved ? JSON.parse(saved) : [];
      setIsSaved(savedList.includes(opportunityId));
    } catch (error) {
      console.error("Error checking saved opportunity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSave = async () => {
    try {
      const saved = await AsyncStorage.getItem(SAVED_OPPORTUNITIES_KEY);
      let savedList: string[] = saved ? JSON.parse(saved) : [];

      if (isSaved) {
        savedList = savedList.filter((id) => id !== opportunityId);
        setIsSaved(false);
      } else {
        savedList.push(opportunityId);
        setIsSaved(true);
      }

      await AsyncStorage.setItem(SAVED_OPPORTUNITIES_KEY, JSON.stringify(savedList));
    } catch (error) {
      console.error("Error toggling saved opportunity:", error);
    }
  };

  return { isSaved, isLoading, toggleSave };
};
