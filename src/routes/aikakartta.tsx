import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AtlasCaveat,
  AtlasDetail,
  AtlasHeader,
  AtlasLegend,
  AtlasSearch,
  HistoryAtlasMap,
  atlasHead,
} from "@/components/HistoryAtlas";
import { murrosDataQuery } from "@/lib/murros-data";
import type { AtlasFilter } from "@/lib/history-atlas";

export const Route = createFileRoute("/aikakartta")({
  loader: ({ context }) => context.queryClient.ensureQueryData(murrosDataQuery()),
  head: () =>
    atlasHead(
      "Yhteiskunta lähikuvassa",
      "Suomen yhteiskunta 1850–2050 lähennettävänä aikakarttana: ilmiöiden kasautumat, päätökset ja ilmiöitä mittaavat tilastot.",
    ),
  component: ZoomAtlas,
});

function ZoomAtlas() {
  const { data } = useSuspenseQuery(murrosDataQuery());
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [filter, setFilter] = useState<AtlasFilter>("all");
  const [hidden, setHidden] = useState(new Set<number>());
  const pick = (id: string) => {
    setSelected(id);
  };
  const focusOn = (id: string) => {
    setFilter("all");
    setHidden(new Set());
    setSelected(id);
    setFocus(id);
  };
  const toggle = (lane: number) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(lane)) next.delete(lane);
      else next.add(lane);
      return next;
    });
  return (
    <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-7">
      <AtlasHeader mode="zoom" />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Karttapisteiden rajaus">
          {(
            [
              ["all", "Kaikki"],
              ["decisions", "Päätökset"],
              ["measured", "Mitattuja ilmiöitä"],
              ["scenarios", "Skenaariot"],
            ] as const
          ).map(([key, title]) => (
            <Button
              key={key}
              variant={filter === key ? "secondary" : "ghost"}
              size="sm"
              role="radio"
              aria-checked={filter === key}
              onClick={() => {
                setFilter(key);
                setSelected(null);
                setFocus(null);
              }}
            >
              {title}
            </Button>
          ))}
        </div>
        <AtlasSearch data={data} onPick={focusOn} />
      </div>
      <AtlasLegend hidden={hidden} onToggle={toggle} />
      <HistoryAtlasMap
        data={data}
        selected={selected}
        onPick={pick}
        hidden={hidden}
        filter={filter}
        focus={focus}
      />
      <AtlasCaveat />
      <AtlasDetail
        data={data}
        selected={selected}
        onPick={focusOn}
        onClose={() => setSelected(null)}
      />
      {!selected && (
        <section className="mt-6 border-t pt-4" aria-label="Historiallisia kiintopisteitä">
          <h2 className="mb-3 font-display text-xl">Kolme kiintopistettä pitkään kaareen</h2>
          <div className="flex flex-wrap gap-2">
            {["torpparivapautus-1918", "tyoelake-1961", "1990-luvun-lama"].map((id) => {
              const n = data.nodes.find((node) => node.id === id);
              return n ? (
                <Button
                  key={id}
                  variant="outline"
                  className="h-auto whitespace-normal py-2 text-left"
                  onClick={() => focusOn(id)}
                >
                  <span className="tabular-nums text-muted-foreground">{n.year}</span> {n.title}
                </Button>
              ) : null;
            })}
          </div>
        </section>
      )}
    </main>
  );
}
