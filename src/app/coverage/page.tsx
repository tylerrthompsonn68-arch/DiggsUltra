import type { Metadata } from "next";
import { site } from "@/config/site";
import Image from "next/image";
import Link from "next/link";
import { buttonPrimary } from "@/components/form";
import { type CoverageEvent, allCoverageViews, allOnAirHours, allStreamViews, eventVideoViews, events, nextUp, totalViews } from "@/content/coverage";
import { compact } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Coverage",
  description: `Ultramarathon live stream commentary and update videos. ${compact(allCoverageViews)} views on Diggs's race coverage videos across ${events.map((e) => e.name).join(" and ")}, plus live commentary on streams with ${compact(allStreamViews)}+ views.`,
};

const n = (v: number) => v.toLocaleString("en-US");
const cell = (v?: number) => (v === undefined ? "–" : n(v));
const sum = (e: CoverageEvent, k: "instagram" | "tiktok" | "youtube") => e.videos.reduce((s, v) => s + (v.views[k] ?? 0), 0);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t-2 border-ink pt-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</dt>
      <dd className="font-display mt-1 text-4xl">{value}</dd>
    </div>
  );
}

function EventSection({ e, first }: { e: CoverageEvent; first: boolean }) {
  const hasYouTube = e.videos.some((v) => v.views.youtube !== undefined);
  const igTotal = sum(e, "instagram");
  const ttTotal = sum(e, "tiktok");
  const portrait = e.photo.height > e.photo.width;
  return (
    <section aria-labelledby={`${e.slug}-heading`} id={e.slug} className={`${first ? "mt-12" : "mt-16"} border-t-2 border-ink pt-8`}>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sage">{e.when} · {e.where}</p>
      <h2 id={`${e.slug}-heading`} className="font-display mt-2 text-3xl sm:text-4xl">{e.name}</h2>

      <div className={`mt-8 grid items-start gap-10 ${portrait ? "md:grid-cols-[22rem_1fr]" : "md:grid-cols-2"}`}>
        <Image
          src={e.photo.src}
          alt={e.photo.alt}
          width={e.photo.width}
          height={e.photo.height}
          sizes={portrait ? "(min-width: 768px) 22rem, 100vw" : "(min-width: 768px) 30rem, 100vw"}
          className="w-full rounded-sm"
          priority={first}
        />
        <div>
          {e.story.length > 0 && <div className="mb-8 text-ink-muted">
            {e.story.map((p, i) => (
              <p key={i} className={i ? "mt-4" : ""}>{p}</p>
            ))}
            {e.stream && (
              <p className="mt-4">
                {e.stream.hours &&
                  `The ${e.stream.name} ran about ${e.stream.hours} hours${e.stream.onAirHours ? ` and I was on the mic for about ${e.stream.onAirHours} of them` : ""}. `}
                {`It has passed ${compact(e.stream.views)} views on YouTube.`}
                {e.stream.peakViewers &&
                  ` It peaked at ${compact(e.stream.peakViewers)} people watching live${e.stream.typicalViewers ? ` and held steady around ${e.stream.typicalViewers} most of the time` : ""}.`}
              </p>
            )}
            {e.stream?.url && (
              <a href={e.stream.url} target="_blank" rel="noopener" className="mt-4 inline-block text-sm font-semibold text-ink underline hover:text-sage">
                {e.stream.linkLabel}
              </a>
            )}
          </div>}

          <dl className="grid gap-6 sm:grid-cols-2">
            <Stat label={`Views on my ${e.name} videos`} value={compact(eventVideoViews(e))} />
            {e.stream && <Stat label={`Views on the ${e.stream.name}`} value={`${compact(e.stream.views)}+`} />}
            {e.stream?.onAirHours && <Stat label="Hours on the mic" value={`~${e.stream.onAirHours}`} />}
            {e.stream?.peakViewers && <Stat label="Peak live viewers" value={compact(e.stream.peakViewers)} />}
          </dl>

        </div>
      </div>

      <div className="mt-10 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <caption className="mb-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-muted">
            My {e.name} videos, by type
          </caption>
          <thead className="border-b border-rule text-ink-muted">
            <tr>
              <th className="py-2 font-normal">Videos</th>
              {hasYouTube && <th className="py-2 text-right font-normal">YouTube</th>}
              <th className="py-2 text-right font-normal">Instagram</th>
              <th className="py-2 text-right font-normal">TikTok</th>
              <th className="py-2 text-right font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {e.videos.map((v) => (
              <tr key={v.label} className="border-b border-rule">
                <td className="py-3">
                  <span className="font-semibold">{v.label}</span>
                  <span className="block text-ink-muted">{v.detail}</span>
                </td>
                {hasYouTube && <td className="py-3 text-right tabular-nums">{cell(v.views.youtube)}</td>}
                <td className="py-3 text-right tabular-nums">{cell(v.views.instagram)}</td>
                <td className="py-3 text-right tabular-nums">{cell(v.views.tiktok)}</td>
                <td className="py-3 text-right font-semibold tabular-nums">{n(totalViews(v.views))}</td>
              </tr>
            ))}
            <tr>
              <td className="py-3 font-semibold">All {e.name} videos</td>
              {hasYouTube && <td className="py-3 text-right tabular-nums">{n(sum(e, "youtube"))}</td>}
              <td className="py-3 text-right tabular-nums">{n(igTotal)}</td>
              <td className="py-3 text-right tabular-nums">{n(ttTotal)}</td>
              <td className="py-3 text-right font-semibold tabular-nums">{n(eventVideoViews(e))}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-xs text-ink-muted">Views as of {e.asOf}.</p>
      </div>

      {e.gallery && e.gallery.length > 0 && (
        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {e.gallery.map((g) => (
            <li key={g.src}>
              <Image src={g.src} alt={g.alt} width={g.width} height={g.height} sizes="(min-width: 640px) 20rem, 50vw" className="aspect-[3/4] w-full rounded-sm object-cover" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function CoveragePage() {
  return (
    <article className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl sm:text-5xl">Coverage</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">
        I call races live and keep fans in the loop before, during, and after. Here&apos;s what that looked like, race by race.
      </p>

      <section aria-labelledby="commentator-heading" className="mt-10 rounded-sm border-2 border-ink px-6 py-6">
        <h2 id="commentator-heading" className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Live stream commentator for</h2>
        <ul className="mt-4 flex flex-wrap items-center gap-x-10 gap-y-4">
          {[...events].reverse().map((e) => (
            <li key={e.slug}>
              <a href={`#${e.slug}`} className="block hover:opacity-80">
                {e.logo ? (
                  <Image src={e.logo.src} alt={e.name} width={e.logo.width} height={e.logo.height} className="h-16 w-auto sm:h-20" />
                ) : (
                  <span className="font-display text-2xl uppercase sm:text-3xl">{e.name}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <dl className="mt-10 grid gap-6 sm:grid-cols-3">
        <Stat label="Views on my race coverage videos" value={compact(allCoverageViews)} />
        <Stat label="Hours on the mic" value={`~${allOnAirHours}`} />
        <Stat label="Views on the live streams I called" value={`${compact(allStreamViews)}+`} />
      </dl>

      {events.map((e, i) => (
        <EventSection key={e.slug} e={e} first={i === 0} />
      ))}

      <section aria-labelledby="more-heading" className="mt-14 border-t border-rule pt-8">
        <h2 id="more-heading" className="text-xl font-bold">Next up</h2>
        <p className="mt-2 text-ink-muted">{[nextUp.name, nextUp.when, nextUp.where].filter(Boolean).join(" · ")}</p>
      </section>

      <p className="mt-12">
        <Link href="/book" className={buttonPrimary}>Book Diggs for your race</Link>
      </p>
      <p className="mt-4 text-sm text-ink-muted">
        Or email me at{" "}
        <a href={`mailto:${site.email}`} className="font-semibold text-ink underline hover:text-accent">{site.emailDisplay}</a>
      </p>
    </article>
  );
}
