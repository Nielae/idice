"use client";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Link";
import { ZONES } from "@/content/zones";

const STATES = ZONES.flatMap((z) => z.states).sort((a, b) => a.localeCompare(b, "en"));
/** Skills to Jobs: choose a state, get that zone's form. The full list of zones sits below it. */
export function ZonePicker() {
  const [state, setState] = useState(""), zone = ZONES.find((z) => z.states.includes(state));
  return (
    <>
      <div className="zone-pick">
        <label htmlFor="zone-state">Which state do you live in?</label>
        <span className="select"><select id="zone-state" autoComplete="off" value={state} onChange={(e) => setState(e.target.value)}><option value="">Choose your state</option>{STATES.map((s) => <option key={s} value={s}>{s}</option>)}</select></span>
        <p className="vh" role="status">{zone && `${state} is in the ${zone.name} zone. The button to open its form is next.`}</p>
        {zone && <div className="zone-got"><p><b>{state}</b> is in the <b>{zone.name}</b> zone.</p><ButtonLink kind="main" href={zone.form} arrow="out">Open the form</ButtonLink></div>}
      </div>
      <h3 className="h3 zone-or" id="zones">All six zones</h3>
      <ul className="zones">{ZONES.map((z) => <li key={z.key}><a href={z.form} className={z === zone ? "is-mine" : undefined}><span><b>{z.name}</b><small>{z.states.join(", ")}</small></span><Icon name="export" size={20} /></a></li>)}</ul>
    </>
  );
}
