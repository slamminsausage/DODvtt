import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { characterRepo } from "./repository";
import { normalizeCharacter, type Character } from "./schema";

const KEY = ["characters"] as const;

/** All saved characters for the current user. */
export function useCharacters() {
  return useQuery({ queryKey: KEY, queryFn: async () => (await characterRepo.list()).map(normalizeCharacter) });
}

/** Every character shared with a campaign (all members' Gunslingers). Cloud only. */
export function usePartyCharacters(campaignId: string | null) {
  return useQuery({
    queryKey: [...KEY, "party", campaignId],
    queryFn: async () => (campaignId ? (await characterRepo.party(campaignId)).map(normalizeCharacter) : []),
    enabled: Boolean(campaignId),
  });
}

/** A single saved character by id. */
export function useCharacter(id: string | undefined) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: async () => (id ? characterRepo.get(id).then((c) => (c ? normalizeCharacter(c) : null)) : null),
    enabled: Boolean(id),
  });
}

/** Create or update a character, invalidating the roster + the record. */
export function useSaveCharacter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (character: Character) => characterRepo.save(character),
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.setQueryData([...KEY, saved.id], saved);
    },
  });
}

/** Delete a character. */
export function useDeleteCharacter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => characterRepo.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
