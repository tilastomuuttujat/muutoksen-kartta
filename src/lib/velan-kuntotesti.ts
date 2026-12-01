// Velan kuntotesti: säännöt docs/velan-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/velka.py.
import raw from "@/data/velan-kuntotesti.json";
import type { KuntotestiData } from "./kuntotesti";

export { COUNTRY, SCORE_LABEL, dimensionScore } from "./kuntotesti";
export type { Dimension, Indicator, Meta, Score } from "./kuntotesti";

export const VK = raw as unknown as KuntotestiData;
