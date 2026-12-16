"use client";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Link } from "@/components/ui/Link";
import { CONTACT, FOOTER, officialSites } from "@/content/site";
import { OUT } from "@/lib/routes";
import { useNightSky } from "./Stars";

function Column({ title, links }: { title: string; links: string[][] }) {
  return <div><h2>{title}</h2><ul>{links.map(([t, h]) => <li key={t}><Link href={h}>{t}</Link></li>)}</ul></div>;
}
export function Footer() {
  const sky = useRef<HTMLCanvasElement>(null);
  useNightSky(sky, usePathname());
  return (
    <footer className="site-foot">
      <canvas ref={sky} className="foot-stars" aria-hidden="true" />
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link className="brand" href="/" aria-label="iDICE home"><img src="/assets/logo/logo-light.png" width={200} height={52} alt="iDICE" loading="lazy" /></Link>
            <p className="safe">Applying is free. The only official sites are {officialSites}.</p>
          </div>
          <Column {...FOOTER[0]} /><Column {...FOOTER[1]} />
          <div id="site-contact">
            <h2 tabIndex={-1}>Contact</h2>
            <ul>
              <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email.split("@")[0]}@<wbr />{CONTACT.email.split("@")[1]}</a></li>
              <li><a href={CONTACT.tel}><span className="num">{CONTACT.phone}</span> <small>for debt funds</small></a></li>
              <li><a href={OUT.complaints}>Make a complaint</a></li>
            </ul>
          </div>
          <Column {...FOOTER[2]} />
        </div>
        <p className="sign-off">iDICE is a programme of the Federal Government of Nigeria implemented by the Bank of Industry and co-financed by the AfDB, AFD, IsDB and BOI.</p>
        <div className="foot-base"><span>© 2026 iDICE.</span></div>
      </div>
    </footer>
  );
}
