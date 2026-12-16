import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { CONTACT } from "@/content/site";
import { OUT } from "@/lib/routes";

const Row = ({ href, k, v, out, num }: { href: string; k: string; v: ReactNode; out?: boolean; num?: boolean }) => (
  <li><a className="contact-row" href={href}><span className="contact-k">{k}</span><span className={num ? "contact-v num" : "contact-v"}>{v}</span><Icon name={out ? "export" : "arrow-right"} size={20} /></a></li>
);
/** "Still unsure? Ask a person." debt: the Bank of Industry's fund team answers instead of ours. */
export function ContactBox({ debt }: { debt?: boolean }) {
  const email = debt ? CONTACT.debtEmail : CONTACT.email, [user, host] = email.split("@");
  return (
    <Reveal as="aside" className="contact">
      <h2 className="h3">Still unsure? Ask a person.</h2>
      <p>{debt ? "The Bank of Industry's team can answer questions about this fund. They" : "We"} reply within 2{" "}working days.</p>
      <ul>
        <Row href={`mailto:${email}`} k="Email" v={<>{user}<wbr />@{host}</>} />
        <Row num href={CONTACT.tel} k="Call" v={<>{CONTACT.phone}<small>Bank of Industry, for debt fund applications</small></>} />
      </ul>
      <div className="contact-sub">
        <h3>Something gone wrong? Make a complaint.</h3>
        <p>If you are unhappy with how we or a partner have treated you, tell our complaints desk.</p>
        <ul><Row href={OUT.complaints} k="Online" v={CONTACT.grm} out /></ul>
      </div>
    </Reveal>
  );
}
