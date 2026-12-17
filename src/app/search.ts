import { useEffect, useState } from "react";
import type { Lang } from "@/data";
import { searchEntries, type Entry } from "@/dictionary";
export type Extended = {
  word: string;
  reading: string;
  meaning: string;
  language: Lang;
};
export function useDictionary(code: Lang, term: string, entries: Entry[]) {
  const q = term.trim();
  const [result, setResult] = useState<{
    key: string;
    items: Extended[];
    error?: boolean;
  }>({ key: "", items: [] });
  const key = code + q;
  useEffect(() => {
    if (!q) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          "/api/dictionary?" + new URLSearchParams({ language: code, q }),
          { signal: controller.signal },
        );
        if (!res.ok) throw Error();
        const items = await res.json();
        if (!controller.signal.aborted)
          setResult({
            key,
            items: items.map((i: Extended) => ({ ...i, language: code })),
          });
      } catch {
        if (!controller.signal.aborted)
          setResult({ key, items: [], error: true });
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [code, q, key]);
  const local = searchEntries(entries, q, code);
  const extended = result.key === key ? result.items : [];
  const matches = Array.from(
    new Map([...extended, ...local].map((item) => [item.word, item])).values(),
  );
  matches.sort((a, b) => Number(b.word === q) - Number(a.word === q));
  return {
    matches,
    loading: q && key !== result.key,
    error: key === result.key && result.error,
  };
}
