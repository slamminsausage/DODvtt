import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { characterRepo } from "./repository";
import type { Character } from "./schema";

const KEY = ["characters"] as const;

/** All saved characters for the current user. */
export function useCharacters() {
  return useQuery({ queryKey: KEY, queryFn: () => characterRepo.list() });
}

/** A single saved character by id. */
export function useCharacter(id: string | undefined) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => (id ? characterRepo.get(id) : Promise.resolve(null)),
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
