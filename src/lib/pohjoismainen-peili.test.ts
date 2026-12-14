import { expect, it } from 'vitest';
import { arvo } from './pohjoismaat-macro';
import { keskiluku, peili, ulkojaksot, type PeiliRivi } from './pohjoismainen-peili';
it('keskiarvo ja mediaani: kaksi maata samat, kolme maata eri', () => {
  expect(keskiluku([2, 8], 'mediaani')).toBe(5);
  expect(keskiluku([2, 8], 'keskiarvo')).toBe(5);
  expect(keskiluku([2, 8, 20], 'mediaani')).toBe(8);
  expect(keskiluku([2, 8, 20], 'keskiarvo')).toBe(10);
});
it('Ruotsi–Tanska-vyöhyke ja Norjan lisääminen lasketaan havainnoista', () => {
  const a = peili('unemp', 2024, 2024, false, 'keskiarvo').rows[0]!;
  const se = arvo('SWE', 'unemp', 2024)!; const dk = arvo('DNK', 'unemp', 2024)!;
  expect(a.keski).toBe((se + dk) / 2);
  expect(a.ala).toBe(Math.min(se, dk)); expect(a.yla).toBe(Math.max(se, dk));
  expect(a.ero).toBe(8.4 - (se + dk) / 2);
  expect(peili('unemp', 2024, 2024, true, 'mediaani').rows[0]!.keski).toBe(keskiluku([se, dk, arvo('NOR', 'unemp', 2024)!], 'mediaani'));
});
it('kansallisen valuutan sarja näyttää vain oman perusvuoden muutoksen', () => {
  const result = peili('rGDP_pc', 1990, 2024, false, 'keskiarvo');
  expect(result.base).toBe(1990); expect(result.rows[0]!.suomi).toBe(0);
  expect(result.rows.at(-1)!.suomi).toBeCloseTo(100 * (40619.7 / 28204.9 - 1), 5);
});
it('puuttuvat vuodet eivät muutu nolliksi eikä kriisejä piirretä jatkuvana sarjana', () => {
  expect(peili('unemp', 1860, 1900, false, 'keskiarvo').rows).toEqual([]);
  expect(peili('BankingCrisis', 1990, 2024, false, 'keskiarvo').rows).toEqual([]);
});
it('10 vuotta on kuvaileva raja; aukko ja vyöhykkeeseen paluu katkaisevat jakson', () => {
  const row = (vuosi: number, suomi = 3): PeiliRivi => ({ vuosi, suomi, ruotsi: 1, tanska: 2, norja: null, ala: 1, yla: 2, keski: 1.5, ero: suomi - 1.5 });
  expect(ulkojaksot(Array.from({ length: 10 }, (_, i) => row(2000 + i)))).toEqual([{ alku: 2000, loppu: 2009, suunta: 'yläpuolella', n: 10 }]);
  expect(ulkojaksot(Array.from({ length: 10 }, (_, i) => row(2000 + i + (i > 4 ? 1 : 0))))).toEqual([]);
  expect(ulkojaksot(Array.from({ length: 10 }, (_, i) => row(2000 + i, i === 5 ? 2 : 3)))).toEqual([]);
});
