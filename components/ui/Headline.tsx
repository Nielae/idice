import { Fragment } from "react";
import { cx, vars } from "@/lib/style";

/** A large headline whose words arrive one by one. Screen readers get the whole line at once.
 *  light: how many opening words are set light. accent: the word (counting from 0) picked out in orange. */
export function Headline({ text, as: Tag = "h1", light = 0, accent = -1 }: { text: string; as?: "h1" | "h2"; light?: number; accent?: number }) {
  return (
    <Tag className="display words" aria-label={text}>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}><span className={cx("word", i < light && "lt", i === accent && "ac")} aria-hidden="true" style={vars({ "--w": i })}>{w}</span>{" "}</Fragment>
      ))}
    </Tag>
  );
}
export const wordCount = (text: string) => vars({ "--words": Math.min(text.split(" ").length, 10) });
