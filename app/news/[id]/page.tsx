import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryCard, StoryDate, StoryPicture } from "@/components/news/StoryCard";
import { SeeOpenNow } from "@/components/site/Closing";
import { Crumbs, Page, PageHead } from "@/components/site/Page";
import { ButtonLink, Link, TextLink } from "@/components/ui/Link";
import { Reveal } from "@/components/ui/Reveal";
import { Head, Section } from "@/components/ui/Section";
import { getMoreStories, getStories, getStory, getStoryTypes, relatedHref, type Block } from "@/lib/content";
import { page, story as storyHref } from "@/lib/routes";
import { cx } from "@/lib/style";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = async () => (await getStories()).map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getStory((await params).id);
  if (!s) return {};
  return {
    title: s.short ?? s.title, description: s.excerpt,
    openGraph: { type: "article", siteName: "iDICE", title: s.title, description: s.excerpt, url: storyHref(s.id), publishedTime: s.date, images: [{ url: `/assets/news/share/${s.id}.jpg`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}
/** Each story gets one of the three layouts for its closing band, always the same one. */
const shapesFor = (id: string) => (["b", "c", "a"] as const)[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 3];

function Body({ b }: { b: Block }) {
  if ("p" in b) return <p>{b.p}</p>;
  if ("h" in b) return <h2 className="h3">{b.h}</h2>;
  if ("ul" in b) return <ul>{b.ul.map((t) => <li key={t}>{t}</li>)}</ul>;
  return <blockquote className="pull"><p>“{b.q}”</p><footer>{b.by}</footer></blockquote>;
}

export default async function StoryPage({ params }: Props) {
  const s = await getStory((await params).id);
  if (!s) notFound();
  const [types, more] = await Promise.all([getStoryTypes(), getMoreStories(s)]), type = types.find((t) => t.key === s.type)!, sameType = page(`news?t=${type.key}`);
  return (
    <Page>
      <div className="wrap">
        <Crumbs trail={[["News", page("news")], [type.tab, sameType]]} here={s.short ?? s.title} />
        <PageHead className="art-head" title={s.title} lede={s.excerpt}><p className="art-meta"><Link href={sameType}>{type.label}</Link><StoryDate s={s} long /></p></PageHead>
        <article className="art">
          <StoryPicture s={s} types={types} className="art-pic" sizes="(max-width: 1300px) 92vw, 1200px" eager alt />
          <div className={cx("art-grid", !s.figures.length && "is-plain")}>
            {s.figures.length > 0 && <aside className="art-nums" aria-labelledby="nums-h">
              <h2 className="h3" id="nums-h">In numbers</h2>
              <dl>{s.figures.map((f) => <div key={f.label}><dt>{f.label}</dt><dd className="num">{f.value}</dd></div>)}</dl>
            </aside>}
            <div className="art-body">
              {s.body.map((b, i) => <Body key={i} b={b} />)}
              <div className="art-foot">{s.related && <ButtonLink kind="ghost" href={relatedHref(s)}>{s.related.label}</ButtonLink>}<TextLink href={s.source.url} out>{s.source.label}</TextLink></div>
            </div>
          </div>
        </article>
      </div>
      <Section>
        <Head title="More stories" />
        <Reveal as="ul" className="news-list is-more">{more.map((m) => <StoryCard key={m.id} s={m} types={types} />)}</Reveal>
        <p className="list-after"><ButtonLink kind="ghost" href={page("news")} arrow>All news</ButtonLink></p>
      </Section>
      <SeeOpenNow shapes={shapesFor(s.id)} />
    </Page>
  );
}
