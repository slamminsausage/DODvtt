import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { campaignRepo } from "./repository";
import { isCloudEnabled } from "@/lib/supabase";

const KEY = ["campaigns"] as const;

export function useCampaigns() {
  return useQuery({ queryKey: KEY, queryFn: () => campaignRepo.list(), enabled: isCloudEnabled });
}

export function useCampaignMembers(campaignId: string | null) {
  return useQuery({
    queryKey: [...KEY, campaignId, "members"],
    queryFn: () => (campaignId ? campaignRepo.members(campaignId) : Promise.resolve([])),
    enabled: isCloudEnabled && Boolean(campaignId),
  });
}

export function useCreateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => campaignRepo.create(name),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useJoinCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => campaignRepo.join(code),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

/** The active campaign id (persisted), driving the GM map's realtime sync. */
interface ActiveCampaignState {
  campaignId: string | null;
  setCampaign: (id: string | null) => void;
}
export const useActiveCampaign = create<ActiveCampaignState>()(
  persist(
    (set) => ({ campaignId: null, setCampaign: (campaignId) => set({ campaignId }) }),
    { name: "dod-active-campaign-v1" },
  ),
);
