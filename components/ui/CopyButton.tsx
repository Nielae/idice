"use client";
import { useEffect, useRef, useState } from "react";

/** Copies a piece of text and says so for two seconds. Shown only where the browser allows copying. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [can, setCan] = useState(false), [done, setDone] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { setCan(!!navigator.clipboard); return () => clearTimeout(timer.current); }, []);
  return <button className="btn btn-ghost btn-sm kit-copy" type="button" hidden={!can} onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 2000); })}>{done ? "Copied" : label}</button>;
}
