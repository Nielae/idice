"use client";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Arrow, Line } from "@/components/ui/Icon";
import { CONTACT_PAGE, TOPICS, type TopicKey } from "@/content/site";
import { scrollTo } from "@/lib/motion";
import { cx } from "@/lib/style";

/** One contact form, many doors. <ContactLink topic="fraud"> opens it in a window with that topic chosen; on the Contact page, where
 *  the form is part of the page, it goes there instead. */
const Contact = createContext<{ topic: TopicKey; setTopic: (t: TopicKey) => void; open: (t?: TopicKey) => void }>({ topic: "question", setTopic: () => {}, open: () => {} });
type LinkProps = Omit<ComponentProps<"a">, "href"> & { topic?: TopicKey };

export function ContactLink({ topic, ...rest }: LinkProps) {
  const { open } = useContext(Contact);
  return <a {...rest} href={`${CONTACT_PAGE}#write`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(topic); }} />;
}
export const ContactTextLink = ({ children, ...rest }: LinkProps) => <ContactLink className="textlink" {...rest}><span><span className="tl">{children}</span></span><Arrow /></ContactLink>;

export function ContactProvider({ children }: { children: ReactNode }) {
  const onPage = usePathname() === CONTACT_PAGE, dialog = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState<TopicKey>("question"), [sent, setSent] = useState(false), [round, setRound] = useState(0);
  const open = useCallback((t?: TopicKey) => {
    setTopic((was) => t ?? (was === "fraud" ? "question" : was));   // a general link must not inherit a fraud report's address
    if (onPage) scrollTo(document.getElementById("write")); else dialog.current?.showModal();
    requestAnimationFrame(() => document.getElementById("talk-name")?.focus({ preventScroll: true }));
  }, [onPage]);
  return (
    <Contact value={{ topic, setTopic, open }}>
      {children}
      {!onPage && (
        <dialog ref={dialog} className="talk-dialog" aria-labelledby="write-h" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }} onClose={() => { if (sent) setRound(round + 1); }}>
          <ContactForm key={round} onSent={setSent}><button type="button" className="talk-x" aria-label="Close" onClick={() => dialog.current?.close()}><Line d="m6 6 12 12M18 6 6 18" /></button></ContactForm>
        </dialog>
      )}
    </Contact>
  );
}

type Field = "name" | "email" | "message";
const PROBLEM: Record<Field, string> = { name: "Enter your name.", email: "Enter an email address like name@business.ng.", message: "Write your message." };
const valid = (f: Field, v: string) => (f === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) : !!v.trim());
const EMPTY = { name: "", email: "", message: "" };

/** There is no server: once the fields check out, this opens the visitor's own email app with the message ready, addressed to the
 *  team the topic belongs to. */
export function ContactForm({ children, onSent }: { children?: ReactNode; onSent?: (sent: boolean) => void }) {
  const { topic, setTopic } = useContext(Contact), form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(EMPTY), [bad, setBad] = useState<Field[]>([]), [sent, setSent] = useState("");
  const { to, label } = TOPICS.find((t) => t.key === topic)!;
  useEffect(() => { onSent?.(!!sent); if (sent) done.current?.focus(); }, [sent, onSent]);

  const type = (f: Field, v: string) => { setText((t) => ({ ...t, [f]: v })); if (valid(f, v)) setBad((b) => b.filter((x) => x !== f)); };
  const send = (e: FormEvent) => {
    e.preventDefault();
    const wrong = (Object.keys(text) as Field[]).filter((f) => !valid(f, text[f]));
    setBad(wrong);
    if (wrong.length) { form.current!.querySelector<HTMLElement>(`[name=${wrong[0]}]`)!.focus(); return; }
    const name = text.name.trim();
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(`iDICE: ${label}`)}&body=${encodeURIComponent(`${text.message.trim()}\n\n${name}\n${text.email.trim()}`)}`;
    setSent(name.split(/\s+/)[0]);
  };
  const again = () => { setSent(""); setText(EMPTY); setBad([]); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("input:checked")?.focus()); };
  const field = (f: Field, title: string, control: (props: object) => ReactNode) => {
    const id = `talk-${f === "message" ? "msg" : f}`;
    return (
      <div className={cx("field", f === "message" && "field-wide", bad.includes(f) && "invalid")}>
        <label htmlFor={id}>{title}</label>
        {control({ id, name: f, value: text[f], required: true, "aria-describedby": `${id}-err`, "aria-invalid": bad.includes(f) || undefined, onChange: (e: { target: { value: string } }) => type(f, e.target.value) })}
        <p className="err" id={`${id}-err`}>{PROBLEM[f]}</p>
      </div>
    );
  };
  return (
    <div className={cx("talk", sent && "is-sent")}>
      {children}
      <h2 className="h2" id="write-h">Write to us</h2>
      <p className="talk-sub">Pick what it is about, so it reaches the right people first time. <span>{topic === "fraud" ? "Fraud reports go straight to the African Development Bank." : "We reply within 2 working days."}</span></p>
      <form ref={form} className="talk-form" noValidate onSubmit={send} hidden={!!sent}>
        <fieldset className="talk-topics"><legend>What is it about?</legend>
          <div className="chips">{TOPICS.map((t) => <label key={t.key} className="chip"><input type="radio" name="topic" value={t.key} checked={t.key === topic} onChange={() => setTopic(t.key)} /><span>{t.label}</span></label>)}</div>
        </fieldset>
        {field("name", "Your name", (p) => <input type="text" autoComplete="name" {...p} />)}
        {field("email", "Your email", (p) => <input type="email" inputMode="email" autoComplete="email" {...p} />)}
        {field("message", "Your message", (p) => <textarea rows={5} {...p} />)}
        <div className="talk-go"><button className="btn btn-ink" type="submit">Write the email</button>
          <p className="talk-note">This opens your email app with your message ready to send to <b>{to}</b>. Nothing is sent until you press send there.</p></div>
      </form>
      <div ref={done} className="talk-done" hidden={!sent} tabIndex={-1}>
        <p className="talk-done-h">Thanks, {sent}.</p>
        <p>Your email app should now have your message, addressed to <b>{to}</b>. If nothing opened, write to <a href={`mailto:${to}`}>{to}</a> directly.</p>
        <button className="btn btn-ghost" type="button" onClick={again}>Write another message</button>
      </div>
    </div>
  );
}
