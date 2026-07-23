/** Dead Orbit Decay, seeded content. Swap these imports for Supabase queries
 *  later; the Zod-validated shapes stay identical, so features don't change. */
export { CODEX } from "./codex";
export { LINEAGES } from "./lineages";
export { SKILLS, SKILL_CHAR } from "./skills";
export { PREGENS, ROLES } from "./pregens";
export { BACKGROUND_NAMES, rollName } from "./names";
export { ROLE_PACKAGES, ROLE_PACKAGE_BY_NAME, ADDITIONAL_SKILL_COUNT, type RolePackage } from "./roles";
export { GEAR_CATALOG, GEAR_SUBTYPES, gearFromCatalog, type GearCatalogItem, type GearSubtype } from "./gear";
export { LOADOUTS, CREATION_PRIMARY_PERKS, PERK_TEXT, makePerk, type RoleLoadout, type PerkOption } from "./perks";
export { STARTING_GEAR, startingGearFor } from "./startingGear";
export { NPC_PROFILES, NPC_BY_ID, removalThreshold, type NpcProfile, type NpcTier, type NpcKind } from "./npcs";
export { VEHICLE_PROFILES, VEHICLE_BY_ID, type VehicleProfile, type VehicleKind } from "./vehicles";
