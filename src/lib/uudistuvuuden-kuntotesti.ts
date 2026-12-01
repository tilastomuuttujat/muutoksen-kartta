// Uudistuvuuden kuntotesti: säännöt docs/uudistuvuuden-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/uudistuvuus.py.
import raw from "@/data/uudistuvuuden-kuntotesti.json";
import type { KuntotestiData } from "./kuntotesti";

export const UK = raw as unknown as KuntotestiData;
