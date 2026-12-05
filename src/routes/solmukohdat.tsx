import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AtlasCaveat,
  AtlasDetail,
  AtlasHeader,
  AtlasLegend,
  HistoryAtlasMap,
  atlasHead,
} from "@/components/HistoryAtlas";
import { murrosDataQuery } from "@/lib/murros-data";
import { EPOCHS, epochLandmarks, epochNodes, isDecision, type Epoch } from "@/lib/history-atlas";
import { LANES, laneOf } from "@/lib/system-map";

export const Route = createFileRoute("/solmukohdat")({
  loader: ({ context }) => context.queryClient.ensureQueryData(murrosDataQuery()),
  head: () =>
    atlasHead(
      "Aikakausien solmukohdat",
      "Kuusi toimituksellista näkökulmaa Suomen yhteiskunnan pitkään kehitykseen: aikakaudet, päätökset ja aineiston kattavuus 1850–2050.",
    ),
  component: EpochAtlas,
});

function EpochAtlas() {
  const { data } = useSuspenseQuery(murrosDataQuery());
  const [epochId, setEpochId] = useState("hyvinvointi");
  const epoch: Epoch = EPOCHS.find((e) => e.id === epochId) ?? EPOCHS[0];
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [hidden, setHidden] = useState(new Set<number>());
  const members = epochNodes(data.nodes, epoch);
  const landmarks = epochLandmarks(data.nodes, epoch);
  const toggle = (lane: number) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(lane)) next.delete(lane);
      else next.add(lane);
      return next;
    });
  const focusOn = (id: string) => {
    setSelected(id);
    setFocus(id);
    setHidden(new Set());
  };
  return (
    <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-7">
      <AtlasHeader mode="epochs" />
      <section
        className="grid grid-cols-2 gap-2 border-t pt-4 md:grid-cols-3 xl:grid-cols-6"
        aria-label="Aikakauden valinta"
      >
        {EPOCHS.map((e) => {
          const points = epochNodes(data.nodes, e);
          const counts = LANES.map((_, i) => points.filter((n) => laneOf(n.domains) === i).length);
          return (
            <Button
              key={e.id}
              variant="outline"
              aria-pressed={epochId === e.id}
              onClick={() => {
                setEpochId(e.id);
                setSelected(null);
                setFocus(null);
              }}
              className={`h-auto min-h-32 flex-col items-start justify-between gap-2 whitespace-normal px-3 py-3 text-left ${epochId === e.id ? "border-primary bg-accent" : "bg-card"}`}
            >
              <span className="text-xs tabular-nums text-muted-foreground">
                {e.start}–{e.end}
              </span>
              <span className="min-h-10 text-sm leading-snug">{e.title}</span>
              <svg viewBox="0 0 160 8" className="h-2! w-full!" aria-hidden="true">
                {counts.map((count, i) => (
                  <rect
                    key={i}
                    x={
                      (counts.slice(0, i).reduce((s, c) => s + c, 0) / Math.max(1, points.length)) *
                      160
                    }
                    y="0"
                    width={(count / Math.max(1, points.length)) * 160}
                    height="8"
                    className={`atlas-lane-${LANES[i]?.key ?? "yhteiso"} atlas-dot`}
                  />
                ))}
              </svg>
              <span className="text-xs font-normal text-muted-foreground">
                {points.length} kirjattua pistettä
              </span>
            </Button>
          );
        })}
      </section>
      <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_2fr]" aria-label="Valittu aikakausi">
        <div>
          <p className="mb-1 text-xs font-semibold tabular-nums text-muted-foreground">
            {epoch.start}–{epoch.end}
          </p>
          <h2 className="font-display text-2xl">{epoch.question}</h2>
          <p className="mt-3 text-sm leading-relaxed">{epoch.interpretation}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Toimituksellinen rajaus, ei mitattu paineaalto tai vaikutusten voimakkuus.
          </p>
          <div className="mt-4 flex gap-6 border-y py-3">
            <p>
              <strong className="block font-display text-2xl">{members.length}</strong>
              <span className="text-xs text-muted-foreground">historiapistettä</span>
            </p>
            <p>
              <strong className="block font-display text-2xl">
                {members.filter(isDecision).length}
              </strong>
              <span className="text-xs text-muted-foreground">päätöstä tai instituutiota</span>
            </p>
          </div>
          <h3 className="mb-1 mt-4 text-sm font-semibold">Nostoja aineistosta</h3>
          <p className="mb-2 text-xs text-muted-foreground">
            Aineiston tärkeysluokituksen mukainen poiminta, ei vaikutusten paremmuusjärjestys.
          </p>
          <ol className="divide-y">
            {landmarks.map((n) => (
              <li key={n.id}>
                <Button
                  variant="ghost"
                  className={`h-auto w-full justify-between whitespace-normal px-0 py-2 text-left ${selected === n.id ? "text-primary" : ""}`}
                  onClick={() => focusOn(n.id)}
                >
                  <span className="flex gap-3">
                    <span className="tabular-nums text-muted-foreground">{n.year}</span>
                    <span>{n.title}</span>
                  </span>
                  <ArrowRight className="shrink-0" />
                </Button>
              </li>
            ))}
          </ol>
        </div>
        <div className="min-w-0">
          <AtlasLegend hidden={hidden} onToggle={toggle} />
          <HistoryAtlasMap
            data={data}
            selected={selected}
            onPick={setSelected}
            hidden={hidden}
            focus={focus}
            period={epoch}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            Värillinen aikavyöhyke: valittu aikakausi. Muut aikakaudet jäävät vertailutaustaksi.
          </p>
          <div className="mt-4 border-t pt-3">
            <h3 className="text-sm font-semibold">2027–2050 · avoin tulevaisuus</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Viivoitettu alue ei jatka havaintoja ennusteeksi. Aineiston skenaariot ovat erillisiä,
              avoimia pisteitä.
            </p>
          </div>
        </div>
      </section>
      <AtlasCaveat />
      <AtlasDetail
        data={data}
        selected={selected}
        onPick={focusOn}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}
