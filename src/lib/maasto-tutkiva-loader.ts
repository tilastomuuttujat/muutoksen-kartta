// Lataa public/maasto-v06…v10 -kansioiden selainskriptit testejä varten.
// Skriptit ovat tavallisia <script>-tiedostoja, jotka vievät funktionsa module.exportsiin
// vain Nodessa. Repo on ES-moduuli ("type": "module"), joten require() ei lataa niitä:
// suoritetaan lähdekoodi CommonJS-kääreessä.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const nodeRequire = createRequire(import.meta.url);
const cache = new Map<string, unknown>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function loadScript(path: string): any {
  const abs = resolve(process.cwd(), path);
  if (cache.has(abs)) return cache.get(abs);
  const module = { exports: {} as Record<string, any> };
  const req = (p: string) =>
    p.startsWith("node:") ? nodeRequire(p) : loadScript(resolve(dirname(abs), p));
  new Function("module", "exports", "require", readFileSync(abs, "utf8"))(
    module,
    module.exports,
    req,
  );
  cache.set(abs, module.exports);
  return module.exports;
}
