import { useState, useEffect } from "react";
import { useApi } from "@/context/ApiContext";
import { HomeMetrics } from "../domain/HomeMetrics";

export const useHomeMetrics = (userId?: string) => {
  const { repo } = useApi();
  const [metrics, setMetrics] = useState<HomeMetrics>({
    activeOpportunities: 0,
    pendingApplications: 0,
    volunteersToday: 0,
    impactHoursMonth: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchMetrics = async () => {
      try {
        setLoading(true);

        // Fetch active opportunities count
        const opportunities = await repo.opportunity.list("myOpportunities", userId);
        const activeOpportunities = opportunities.filter((opp) => opp.active).length;

        // Fetch pending applications count
        // TODO: Implement proper query when getAll is available
        const pendingApplications = 0;

        // Mock data for volunteers today and impact hours
        // These would need specific queries/views in Supabase
        const volunteersToday = 0; // TODO: Implement when available
        const impactHoursMonth = 0; // TODO: Implement when available

        setMetrics({
          activeOpportunities,
          pendingApplications,
          volunteersToday,
          impactHoursMonth,
        });
      } catch (err) {
        console.error("Error fetching metrics:", err);
        setError("Failed to fetch metrics");
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [userId, repo]);

  return { metrics, loading, error };
};
