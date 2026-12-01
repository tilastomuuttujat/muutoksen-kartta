// Kotitalouksien kuntotesti: säännöt docs/kotitalouksien-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/kotitalous.py.
import raw from "@/data/kotitalouksien-kuntotesti.json";
import type { KuntotestiData } from "./kuntotesti";

export const HK = raw as unknown as KuntotestiData;
