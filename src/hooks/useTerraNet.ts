import { useEffect, useState } from "react";

const KEY = "terramine-show-net-v1";
const EVT = "terramine-net-change";

/** Device preference: show TerraMine monthly balance net of the game's 17% fee. Display only. */
export function useTerraNet() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(localStorage.getItem(KEY) === "1");
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(EVT, read); window.removeEventListener("storage", read); };
  }, []);
  const set = (v: boolean) => { localStorage.setItem(KEY, v ? "1" : "0"); window.dispatchEvent(new Event(EVT)); };
  return [on, set] as const;
}
