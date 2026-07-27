import { supabase } from "@/lib/supabase";
import { characterSchema, type Character } from "./schema";
import { z } from "zod";

/**
 * Character persistence. One interface, two backends:
 *  - Local Mode: localStorage (offline, single device).
 *  - Cloud Mode: the Supabase `characters` table (accounts, cross-device sync).
 * Both round-trip the exact same Character shape.
 */
export interface CharacterRepository {
  list(): Promise<Character[]>;
  get(id: string): Promise<Character | null>;
  save(character: Character): Promise<Character>;
  remove(id: string): Promise<void>;
  /** Every character shared with a campaign (all members' Gunslingers). Cloud only. */
  party(campaignId: string): Promise<Character[]>;
}

const LS_KEY = "dod-characters-v1";

const localRepo: CharacterRepository = {
  async list() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      const parsed = z.record(characterSchema).safeParse(raw);
      const map = parsed.success ? parsed.data : {};
      return Object.values(map).sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
    } catch {
      return [];
    }
  },
  async get(id) {
    const all = await this.list();
    return all.find((c) => c.id === id) ?? null;
  },
  async save(character) {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      const next: Character = { ...character, updatedAt: new Date().toISOString() };
      raw[next.id] = next;
      localStorage.setItem(LS_KEY, JSON.stringify(raw));
      return next;
    } catch (err) {
      throw new Error(`Failed to save character: ${err instanceof Error ? err.message : "storage unavailable or full"}`);
    }
  },
  async remove(id) {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      delete raw[id];
      localStorage.setItem(LS_KEY, JSON.stringify(raw));
    } catch (err) {
      throw new Error(`Failed to remove character: ${err instanceof Error ? err.message : "storage unavailable"}`);
    }
  },
  // Local Mode has no shared campaigns, so there is no party to fetch.
  async party() {
    return [];
  },
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToCharacter(row: any): Character {
  return characterSchema.parse({
    id: row.id,
    name: row.name,
    tagline: row.tagline ?? undefined,
    role: row.role ?? undefined,
    secondaryRole: row.secondary_role ?? undefined,
    lineageId: row.lineage_id ?? undefined,
    settlement: row.settlement ?? undefined,
    campaignId: row.campaign_id ?? undefined,
    characteristics: row.characteristics,
    grit: row.grit,
    wounds: row.wounds ?? 0,
    conditions: row.conditions ?? [],
    movement: row.movement,
    skills: row.skills ?? [],
    additionalSkills: row.additional_skills ?? [],
    skillPoints: row.skill_points ?? {},
    bubbles: row.bubbles ?? {},
    skillPointPool: row.skill_point_pool ?? 0,
    credits: row.credits ?? 0,
    scrap: row.scrap ?? 0,
    gear: row.gear ?? [],
    perks: row.perks ?? [],
    notes: row.notes ?? "",
    updatedAt: row.updated_at ?? undefined,
  });
}

function buildCloudRepo(): CharacterRepository {
  const db = supabase!;
  return {
    async list() {
      const { data, error } = await db.from("characters").select("*").order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(rowToCharacter);
    },
    async get(id) {
      const { data, error } = await db.from("characters").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? rowToCharacter(data) : null;
    },
    async save(character) {
      const { data: auth } = await db.auth.getUser();
      const row = {
        id: character.id,
        owner_id: auth.user?.id,
        name: character.name,
        tagline: character.tagline ?? null,
        role: character.role ?? null,
        secondary_role: character.secondaryRole ?? null,
        lineage_id: character.lineageId ?? null,
        settlement: character.settlement ?? null,
        campaign_id: character.campaignId ?? null,
        characteristics: character.characteristics,
        grit: character.grit,
        wounds: character.wounds,
        conditions: character.conditions,
        movement: character.movement,
        skills: character.skills,
        additional_skills: character.additionalSkills,
        skill_points: character.skillPoints,
        bubbles: character.bubbles,
        skill_point_pool: character.skillPointPool,
        credits: character.credits,
        scrap: character.scrap,
        gear: character.gear,
        perks: character.perks,
        notes: character.notes,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await db.from("characters").upsert(row).select("*").single();
      if (error) throw error;
      return rowToCharacter(data);
    },
    async remove(id) {
      const { error } = await db.from("characters").delete().eq("id", id);
      if (error) throw error;
    },
    async party(campaignId) {
      const { data, error } = await db.from("characters").select("*").eq("campaign_id", campaignId).order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []).map(rowToCharacter);
    },
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export const characterRepo: CharacterRepository = supabase ? buildCloudRepo() : localRepo;
