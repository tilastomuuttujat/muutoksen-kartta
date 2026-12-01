// Siirtymän kuntotesti: säännöt docs/siirtyman-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/siirtyma.py.
import raw from "@/data/siirtyman-kuntotesti.json";
import type { KuntotestiData } from "./kuntotesti";

export const SK = raw as unknown as KuntotestiData;
