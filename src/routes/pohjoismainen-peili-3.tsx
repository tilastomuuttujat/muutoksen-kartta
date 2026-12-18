import { createFileRoute } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { Peili3, type Tila } from "@/components/Peili3";

// Säännöt: docs/pohjoismainen-peili-3.md. Valinnat tallentuvat osoitteeseen.
const title = "Pohjoismainen peili 3 – Murrosmatriisi";
const description =
  "Suomen ero Ruotsiin, Tanskaan ja Norjaan 1850–2024 yhdellä näytöllä: teemakäyrät, poikkeukselliset muutokset, kriisit, päätökset, lait ja hallitukset samalla aika-akselilla.";

export const Route = createFileRoute("/pohjoismainen-peili-3")({
  validateSearch: zodValidator(
    z.object({
      verrokit: fallback(z.coerce.string(), "se-dk").default("se-dk"),
      erikseen: fallback(z.coerce.string(), "0").default("0"),
      alku: fallback(z.number(), 1950).default(1950),
      kayrat: fallback(z.coerce.string(), "teemat").default("teemat"),
      tasoitus: fallback(z.coerce.string(), "5").default("5"),
      linssi: fallback(z.coerce.string(), "0").default("0"),
      valitut: fallback(z.coerce.string(), "").default(""),
      vuosi: fallback(z.number(), 0).default(0),
    }),
  ),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Peili3Page,
});

const JAKSOT = [1850, 1900, 1950, 1990];

function Peili3Page() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const tila: Tila = {
    maat: s.verrokit === "se-dk-no" ? ["FIN", "SWE", "DNK", "NOR"] : ["FIN", "SWE", "DNK"],
    erikseen: s.erikseen === "1",
    alku: JAKSOT.includes(s.alku) ? s.alku : 1950,
    kayrat: s.kayrat === "ryhmat" ? "ryhmat" : "teemat",
    tasoitus: s.tasoitus !== "0",
    linssi: s.linssi === "1",
    valitut: s.valitut === "" ? null : s.valitut === "-" ? [] : s.valitut.split("|"),
    vuosi: s.vuosi || null,
  };
  const aseta = (p: Partial<Tila>) =>
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => ({
        ...prev,
        ...(p.maat && { verrokit: p.maat.length === 4 ? "se-dk-no" : "se-dk" }),
        ...(p.erikseen !== undefined && { erikseen: p.erikseen ? "1" : "0" }),
        ...(p.alku !== undefined && { alku: p.alku }),
        ...(p.kayrat && { kayrat: p.kayrat }),
        ...(p.tasoitus !== undefined && { tasoitus: p.tasoitus ? "5" : "0" }),
        ...(p.linssi !== undefined && { linssi: p.linssi ? "1" : "0" }),
        ...(p.valitut !== undefined && {
          valitut: p.valitut === null ? "" : p.valitut.length ? p.valitut.join("|") : "-",
        }),
        ...(p.vuosi !== undefined && { vuosi: p.vuosi ?? 0 }),
      }),
    });
  return <Peili3 tila={tila} aseta={aseta} />;
}
