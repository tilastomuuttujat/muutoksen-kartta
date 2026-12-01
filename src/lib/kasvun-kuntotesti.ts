// Kasvun kuntotesti: säännöt docs/kasvun-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/kasvu.py.
import raw from "@/data/kasvun-kuntotesti.json";
import type { KuntotestiData } from "./kuntotesti";

export const KK = raw as unknown as KuntotestiData;
