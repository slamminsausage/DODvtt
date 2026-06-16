import type { Perk } from "@/lib/characters/schema";

/**
 * Role Perks (Quickstart). Each role offers two Primary perks (choose one) and
 * two Secondary perks (choose one). Players pick at creation; more unlock
 * through Bubble milestones later.
 */
export interface RolePerks { primary: Perk[]; secondary: Perk[] }

export const PERKS_BY_ROLE: Record<string, RolePerks> = {
  Gunman: {
    primary: [
      { label: "primary", name: "Controlled Pairs", text: "When you succeed on a Firearms roll by +2 or more, immediately make a second attack against the same or an adjacent target using only your Characteristic dice (no skill dice). The second attack generates no additional Heat." },
      { label: "primary", name: "Read the Room", text: "Before any combat begins, ask the GM one question about the opposition that they must answer honestly: number, positioning, or armament. Once per scene." },
    ],
    secondary: [
      { label: "secondary", name: "Brass Discipline", text: "Once per session, reroll a single die on a Firearms roll and keep the new result. This does not trigger the +2 Heat reroll cost." },
      { label: "secondary", name: "Hard Cover", text: "When you take the Full Defense Major Action, your cover bonus increases to -2d6 against ranged attacks instead of -1d6 until your next turn." },
    ],
  },
  Mechanic: {
    primary: [
      { label: "primary", name: "Jury Rig", text: "Once per scene, declare a broken or unavailable piece of equipment functional for one use, no roll required. After that use it fails permanently unless properly repaired." },
      { label: "primary", name: "System Read", text: "When you first interact with any infrastructure, installation, or vehicle, ask the GM two questions about it (capacity, weak points, access routes, current state) before rolling. Answers are accurate to the system's observable data." },
    ],
    secondary: [
      { label: "secondary", name: "Scavenger's Eye", text: "Once per scene, identify one piece of usable salvage in any environment without a roll. The GM determines what it is and its condition." },
      { label: "secondary", name: "Steady Hands", text: "Repair and Engineering rolls made under time pressure (combat, active crisis) do not suffer the usual situational penalty for haste." },
    ],
  },
  Wanderer: {
    primary: [
      { label: "primary", name: "Ghost Trail", text: "When you leave a location, declare you left no readable sign. The GM cannot use your passage as a core clue for opposition tracking. Once per session, no roll." },
      { label: "primary", name: "Known Country", text: "In any region you have visited, you always know one exit route, one concealed position, and one local contact the GM must make available when asked. Not guaranteed safe. Only real." },
    ],
    secondary: [
      { label: "secondary", name: "Light Load", text: "You never suffer movement penalties from environmental conditions (sand, rubble, low-visibility terrain) that would affect other characters." },
      { label: "secondary", name: "Read the Weather", text: "Once per session, accurately predict one incoming environmental condition (storm, heat surge, signal blackout) before it arrives. The GM confirms timing and severity." },
    ],
  },
  Speaker: {
    primary: [
      { label: "primary", name: "The Version That Sticks", text: "After any scene you were present for, declare the narrative that circulates about it. One faction or NPC group in the region takes that shaped account as their baseline and acts on it until contradicted by direct evidence. Once per session." },
      { label: "primary", name: "Pull", text: "Once per scene, when an NPC is about to take a hostile or uncooperative action, interrupt before the roll with a Persuasion or Insight roll vs their WIL. Success: they delay and re-evaluate. Partial: they hesitate but follow through at -1d6. Failure: it proceeds and you have shown your hand." },
    ],
    secondary: [
      { label: "secondary", name: "Unreadable", text: "Once per scene, refuse a single Insight or Deception roll made against you. The roll simply does not happen and yields no information." },
      { label: "secondary", name: "Plant the Seed", text: "When you fail a Persuasion roll, choose to have the target remain neutral rather than hostile. They did not agree, but the door stays open." },
    ],
  },
  Outlaw: {
    primary: [
      { label: "primary", name: "Clean Exit", text: "Once per session, after any scene in which you generated Heat, reduce that scene's Heat contribution by 2. Declared after the fact, not before." },
      { label: "primary", name: "Borrowed Time", text: "Once per session, when you would be caught, cornered, or identified beyond doubt, declare you had an exit prepared. You are gone. The GM determines what you had to leave behind." },
    ],
    secondary: [
      { label: "secondary", name: "Blend", text: "In any crowd or busy public space, pursuit rolls against you suffer -1d6, and you do not need to roll to maintain basic cover there." },
      { label: "secondary", name: "Throwaway", text: "Once per session, when caught with incriminating gear or documentation, declare it false or planted, no roll required. The fiction must support plausibility, but the GM cannot call it impossible." },
    ],
  },
  Pugilist: {
    primary: [
      { label: "primary", name: "Structural", text: "When you cause a Wound, choose one Shocked condition to apply automatically in addition to the normal Shock Check result. The target suffers both." },
      { label: "primary", name: "Presence", text: "At the start of any scene where violence is possible, all NPCs in close range who can see you must beat your Intimidation pool with their WIL. Those who fail start at disadvantage on their first action and lose initiative priority against you. Costs no action; costs Heat if the scene is public." },
    ],
    secondary: [
      { label: "secondary", name: "Shake It Off", text: "Once per combat, when you take a Wound, delay the Grit ceiling reduction until the end of the scene rather than applying it immediately. Wound penalties still apply." },
      { label: "secondary", name: "Footwork", text: "Disengaging from melee never costs a consequence, even on a Minor Action. You simply leave; the GM may not apply a complication to a clean disengage." },
    ],
  },
};
