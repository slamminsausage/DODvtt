/**
 * Background name table (Field Codex ch.03). A d100 of Periphery-flavored
 * names: something cool, but not too cool. You do not want to become a symbol.
 * Used as inspiration in the Codex and by the Builder's name roller.
 */
export const BACKGROUND_NAMES: string[] = [
  "Irix Vale", "Nyra Meridian", "Cael Rho", "Venn Apogee", "Luma Drift",
  "Aris Lock", "Sera Vector", "Tal Kepler", "Oryn Halcyon", "Mira Zenith",
  "Brann Kord", "Petra Malvek", "Dorn Halstrom", "Tarek Voss", "Marda Grel",
  "Kress Anvil", "Gora Talvek", "Halvek Drast", "Varka Stone", "Jorun Bast",
  "Elara Vire", "Xyil Cairn", "Soren Valeen", "Liora Thorne", "Calen Moss",
  "Mirae Hollis", "Ardin Kest", "Selis Rowan", "Kaelin March", "Virel Ashcroft",
  "Jax Vire", "Corva Halden", "Renn Voss", "Daria Krail", "Vox Nadir",
  "Kaine Sol", "Lysa Meridian", "Bram Cutter", "Nox Irons", "Ilex Rho",
  "Elias Verdan", "Seraphine Alcott", "Gideon Marrow", "Helena Ivers", "Adrian Solenne",
  "Lucien Rhoen", "Thalia Viremont", "Octavian Hale", "Miriam Calder", "Cassian Merrow",
  "Mara Ivers", "Kellan Rho", "Rowan Pike", "Sera Flint", "Dorian Keel",
  "Alia March", "Brant Hollow", "Tessa Vane", "Jace Merrow", "Vira Holt",
  "Ren Quill", "Ash Krail", "Vale Irons", "Cutter Rynn", "Skye Dax",
  "Corin Slate", "Nyra Ashfall", "Jex Morrow", "Sol Marr", "Vex Hollow",
  "Kael Ward", "Luma Thatch", "Orin Locke", "Mira Fen", "Tomas Krail",
  "Bren Keel", "Sable Corvin", "Harlow Nadir", "Pryce Hollow", "Calder Vire",
  "Rook Glass", "Tams Vale", "Hal Rook", "Cira Thorn", "Brask Iver",
  "Selene March", "Imani Drax", "Rhys Corven", "Neris Dock", "Vael Meridian",
  "Halden Pike", "Liora Kest", "Aris Hollow", "Venn Calder", "Kaine Voss",
  "Sera Thorne", "Dax Perihelion", "Nywen Solis", "Rowan Krail", "Gideon Ward",
];

/** Roll a random background name (a d100 on the table). */
export function rollName(): string {
  return BACKGROUND_NAMES[Math.floor(Math.random() * BACKGROUND_NAMES.length)];
}
