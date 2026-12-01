// Väestön kestävyyden kuntotesti: säännöt docs/vaeston-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/vaesto.py.
import raw from "@/data/vaeston-kuntotesti.json";
import type { KuntotestiData } from "./kuntotesti";

export const PK = raw as unknown as KuntotestiData;
