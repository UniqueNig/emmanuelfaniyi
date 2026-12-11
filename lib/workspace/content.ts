import "server-only";
import type { ContentDay, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getProfile, getProjects, getServices } from "@/lib/data/profile";
import { areaList } from "@/lib/places";
import { portfolioUrl } from "@/lib/seo";
import { addDays, dayName, longDate, today, weekday } from "./format";
import { hasGemini, writeJson } from "./gemini";
import { getSettings } from "./owner";
import { STARTER_WEEK } from "./starter-week";
import { captionsSchema, commentsSchema, mediaSchema, MEDIA_TYPES, type Captions, type Media, type MediaType, type Platform } from "./types";

/** The week's shape, Monday to Sunday: what each day's post is for and the media that suits it. */
const ROTA: { pillar: string; media: MediaType; brief: string }[] = [
  { pillar: "Useful tip", media: "graphic", brief: "One practical tip for business owners about websites, online selling or being found on Google, told through an imagined shop, trader or small business. The graphic is a checklist, so fill points with 3 or 4 items of at most 6 words." },
  { pillar: "Project story", media: "screenshot", brief: "The story of one listed project: start with the person who uses it and what could go wrong for them, then what was built. Set projectSlug to that project's slug." },
  { pillar: "Behind the build", media: "video", brief: "A 30 to 45 second video the owner films on a phone or as a screen recording. Fill shots with 4 to 6 shots, each with what to show and the exact words to say. Show only public pages or the owner's own website: never a client's private dashboard, and never code." },
  { pillar: "Straight talk", media: "graphic", brief: "A mistake or wrong belief that costs small businesses customers, shown as a short imagined scene with a customer in it. The graphic is one bold line from the scene with a short question under it, so fill ask and leave points empty." },
  { pillar: "Work with me", media: "graphic", brief: "Offer one listed service by comparing it to something from daily life, like a shop, a kitchen or a bus, with a clear next step. Fill points with 3 or 4 things the client gets, at most 6 words each." },
  { pillar: "Personal", media: "photo", brief: "Something human about working as a developer, built only from the facts given. The owner must use a real photo of themselves: in brief, say exactly what photo to take, where, and how. Ask for space on the left of the photo, because the headline sits there." },
  { pillar: "Conversation", media: "graphic", brief: "One easy question business owners or developers will want to answer. Fill points with 3 or 4 short answer options, or leave it empty." },
];

/** What a date's post will be for, known before it is written. */
export const themeFor = (date: string): string => ROTA[weekday(date)].pillar;

export type StudioDay = Omit<ContentDay, "captions" | "media"> & { captions: Captions; media: Media };

const parse = (row: ContentDay): StudioDay => ({ ...row, captions: captionsSchema.parse(row.captions), media: mediaSchema.parse(row.media) });

export async function getDays(userId: string, from: string, to: string): Promise<StudioDay[]> {
  const rows = await prisma.contentDay.findMany({ where: { userId, date: { gte: from, lte: to } }, orderBy: { date: "asc" } });
  return rows.map(parse);
}

export async function getDay(userId: string, date: string): Promise<StudioDay | null> {
  const row = await prisma.contentDay.findUnique({ where: { userId_date: { userId, date } } });
  return row ? parse(row) : null;
}

const writtenSchema = z.object({
  days: z.array(
    z.object({
      date: z.string().describe("The date you were given, unchanged"),
      topic: z.string().describe("What the post is about, at most 10 words"),
      captions: z.object({
        linkedin: z.string().describe("A story of 100 to 180 words in very short paragraphs, ends with a question, 3 or 4 hashtags on the last line, no emoji or one"),
        facebook: z.string().describe("The same story told shorter, 50 to 100 words, like talking to a friend, at most 2 emoji, no hashtags"),
        x: z.string().describe("The heart of the story in a few short lines, at most 260 characters in total, no hashtags"),
        instagram: z.string().describe("40 to 100 words, first line drops the reader into the story, at most 2 emoji, a call to comment or DM, 5 or 6 hashtags on the last line. Never a web address: say link in bio"),
      }),
      comments: z.array(z.string()).describe("3 to 5 comments for the owner to post under this post, in order. At most 200 characters each, no hashtags"),
      media: z.object({
        type: z.enum(MEDIA_TYPES),
        brief: z.string().describe("Tells the owner what to use or shoot, 1 to 3 sentences"),
        headline: z.string().describe("Words on the graphic or video cover, at most 9 words, no emoji"),
        ask: z.string().nullable().describe("A short question under the headline, at most 8 words, or null"),
        points: z.array(z.string()),
        projectSlug: z.string().nullable(),
        shots: z.array(z.object({ show: z.string(), say: z.string() })),
      }),
    })
  ),
});

/**
 * The owner's best post so far (11 December 2026, close to 5,000 views and 90
 * likes on LinkedIn in its first day). Its shape is the one to copy.
 */
const BEST_POST = `I build websites for other people. This week, I worked on my own.

It started when I opened Eric Boluwatife's website. Eric is a web designer and developer in Lagos. I loved everything I was seeing, the look, the feel, all of it.

Then I opened mine.

Mine was not bad. It had my name, my photo and my projects. But think of a business owner who lands there and wants to hire me. How much will it cost? How long will it take? What happens after I pay? They would have to message me and ask.

So I gave it a new look. Now you can see my starting prices, how long each job takes, and how I work from the first chat to the day we launch.

Eric, thank you. You didn't know you were teaching somebody.

Whose work has made you go back and do yours better? Tag them. They may not know.`;

/** Whole posts teach the voice far better than rules do, above all to the smaller models. */
const EXAMPLES = [3, 4, 1]
  .map((i) => STARTER_WEEK[i])
  .map((p) => `"""
LinkedIn: ${p.captions.linkedin}

Facebook: ${p.captions.facebook}

X: ${p.captions.x}

Instagram: ${p.captions.instagram}

Comments:
${p.comments.map((c) => `- ${c}`).join("\n")}
"""`)
  .join("\n\n");

/** The writer's instructions. Only facts already public on the portfolio go in. */
async function instructions(userId: string): Promise<{ system: string; slugs: string[] }> {
  const [user, profile, projects, services, settings] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { username: true } }),
    getProfile(userId),
    getProjects(userId),
    getServices(userId),
    getSettings(userId),
  ]);
  const name = profile?.name ?? user.username;
  const first = name.split(" ")[0];
  const system = `You write social media posts for ${name}, ${profile?.title}, based in ${areaList(profile?.serviceAreas) || profile?.location}, Nigeria. They are read by small business owners, event organisers, NGOs and other developers, mostly in Nigeria. The aim is for ${first} to be trusted, remembered and hired.

How ${first} writes:
- ${first} tells stories. Open with a person, a moment or a small problem the reader can see, let something happen, then say what it teaches in one or two plain lines.
- Very simple English that a trader, a student and a bank manager would all enjoy. Short sentences. Common words. A little Nigerian flavour is welcome, like "small small" or "he is not picking his calls". No big grammar, no technical words unless a daily-life picture explains them.
- Write the way people talk. Vary how posts open and end. Be funny when it fits.
- Simple and straight to the point, like ${first}'s best post below. Say what happened in the first short line. One idea per short paragraph of one to three sentences. Say the problem the way a customer would feel it. Say plainly what changed. When the true story has a real person in it, give them credit and thank them by name near the end. Close with one easy question people can answer in a few words.

${first}'s best post so far, on LinkedIn. Copy its shape, not its subject, and never mention the people in it:
"""
${BEST_POST}
"""

Posts in ${first}'s style. Copy this way of telling a story, not the subjects or the sentences:
${EXAMPLES}

Never sound like AI or an advert:
- No "It's not X, it's Y", no neat pairs of opposites, no groups of three for effect, no one-line wise sayings to close.
- None of these: elevate, unlock, seamless, leverage, game changer, journey, digital landscape, transform, empower, "here's the thing", "let that sink in", "in today's world".
- No arrows, no em dashes, no lists with an emoji on every line.

True and imagined stories:
- Use only the facts below, and the true story ${first} gives you, if there is one. Never invent clients, quotes, reviews, numbers, results, awards, feelings or events in ${first}'s life.
- The facts below are written for developers. Never copy their wording. Say what a thing does for the person using it: not "hourly imports from RSS feeds" but "new jobs show up every hour, even when the owner is sleeping". Leave out the names of tools, languages and features nobody outside tech knows.
- Don't call a real client "he" or "she", and never say how a client felt.
- When those facts don't hold a story, imagine one about somebody else and say so at the start with "Imagine", "Let's say" or "Picture this". Never let the reader think it happened.

Comments:
- ${first} posts these under the post to keep people talking. One can add a useful detail, one can ask an easy question, one can invite people to look at the work or send a message.
- Write them the way you would talk to a friend, about this post's story. "Check out my work" and "send me a message to discuss your project" are too stiff.
- Each must make sense alone and on every platform. Never pretend to be another person or a customer.

Rules:
- Name a price only if it is listed below, and call it a starting price.
- Don't refer to news, trends or holidays unless you are certain of the date.
- No clickbait.
- Write each platform's caption fresh for that platform. Never paste the same text twice.
${settings.voiceNotes ? `- From ${first}: ${settings.voiceNotes}\n` : ""}
Portfolio: ${portfolioUrl(user.username, profile)}
About: ${profile?.bio ?? ""}

Services:
${services.map((s) => `- ${s.title}: ${s.description} From ${s.priceFrom ?? "a quote"}${s.priceFromUsd ? ` or ${s.priceFromUsd}` : ""}${s.timeline ? `, ${s.timeline}` : ""}.`).join("\n")}

Projects:
${projects.map((p) => `- ${p.title} (slug: ${p.slug}; role: ${p.role}; ${p.year}): ${p.summary} ${p.description}`).join("\n")}`;
  return { system, slugs: projects.map((p) => p.slug) };
}

type Written = { date: string; topic: string; captions: Captions; comments: string[]; media: Media };

async function write(userId: string, dates: string[], story?: string): Promise<Written[]> {
  const [{ system, slugs }, recent] = await Promise.all([
    instructions(userId),
    prisma.contentDay.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 40, select: { topic: true, media: true } }),
  ]);
  const featured = new Set(recent.map((r) => mediaSchema.safeParse(r.media).data?.projectSlug).filter(Boolean).slice(0, 6));
  const { days } = await writeJson(
    system,
    [
      "Write one post for each day listed here.",
      story
        ? `${dates[0]}. Choose the media type that suits the story best: "photo" when the owner should be in the picture, otherwise "graphic" with a short line from the story as the headline and a question in ask.\n\nThe true story to tell, in the owner's own words. Build the whole post on it and add nothing that it doesn't say:\n"""\n${story}\n"""`
        : dates.map((d) => `${dayName(d)} ${longDate(d)}, date ${d}. ${ROTA[weekday(d)].pillar}. Media type: ${ROTA[weekday(d)].media}. ${ROTA[weekday(d)].brief}`).join("\n"),
      "Leave points and shots empty, and ask and projectSlug null, when a day doesn't call for them.",
      !story && recent.length > 0 && `Already used, so choose different topics: ${recent.map((r) => r.topic).join("; ")}.`,
      !story && featured.size > 0 && `Projects featured lately, so choose others: ${[...featured].join(", ")}.`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    writtenSchema
  );

  return days
    .filter((d) => dates.includes(d.date))
    .map((d) => {
      // A made-up slug would leave the graphic without its picture.
      const projectSlug = d.media.projectSlug && slugs.includes(d.media.projectSlug) ? d.media.projectSlug : null;
      return {
        date: d.date,
        topic: d.topic.trim(),
        captions: captionsSchema.parse(d.captions),
        comments: commentsSchema.parse(d.comments.filter((c) => c.trim()).slice(0, 5)),
        media: mediaSchema.parse({
          ...d.media,
          type: d.media.type === "screenshot" && !projectSlug ? "graphic" : d.media.type,
          ask: d.media.ask?.trim() || null,
          points: d.media.points.filter((p) => p.trim()).slice(0, 4),
          shots: d.media.shots.slice(0, 8),
          projectSlug,
        }),
      };
    });
}

const json = (v: Captions | Media) => v as unknown as Prisma.InputJsonValue;

export type FillResult = { added: number; needsKey: boolean };

/** How many of the next seven days are empty, and whether anything can fill them. */
export async function planStatus(userId: string): Promise<{ missing: number; canFill: boolean }> {
  const start = today();
  const wanted = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const rows = await prisma.contentDay.findMany({
    where: { userId, OR: [{ date: { in: wanted } }, { starter: { not: null } }] },
    select: { date: true, starter: true },
  });
  const empty = wanted.filter((d) => !rows.some((r) => r.date === d));
  const used = new Set(rows.map((r) => r.starter));
  return { missing: empty.length, canFill: hasGemini() || empty.some((d) => !used.has(STARTER_WEEK[weekday(d)].topic)) };
}

/**
 * Fills the empty days among the next `days` days. The hand-written starter
 * posts go first; after that, Gemini writes the rest.
 */
export async function fillDays(userId: string, days = 7): Promise<FillResult> {
  const start = today();
  const wanted = Array.from({ length: days }, (_, i) => addDays(start, i));
  const [existing, starters] = await Promise.all([
    prisma.contentDay.findMany({ where: { userId, date: { in: wanted } }, select: { date: true } }),
    prisma.contentDay.findMany({ where: { userId, starter: { not: null } }, select: { starter: true } }),
  ]);
  const have = new Set(existing.map((e) => e.date));
  const used = new Set(starters.map((s) => s.starter));
  const save = (date: string, d: Omit<Written, "date">, starter: string | null) =>
    prisma.contentDay.upsert({
      where: { userId_date: { userId, date } },
      create: { userId, date, starter, pillar: themeFor(date), topic: d.topic, captions: json(d.captions), comments: d.comments, media: json(d.media), posted: [] },
      // Keeps what is already there if two tabs fill the same day.
      update: {},
    });

  let added = 0;
  const left: string[] = [];
  for (const date of wanted.filter((d) => !have.has(d))) {
    const starter = STARTER_WEEK[weekday(date)];
    if (used.has(starter.topic)) {
      left.push(date);
      continue;
    }
    await save(date, starter, starter.topic);
    added++;
  }

  if (left.length === 0) return { added, needsKey: false };
  if (!hasGemini()) return { added, needsKey: true };
  // A whole week in one request can take longer than a model is given, so it
  // goes in small groups. Whatever comes back is kept, even if a group fails.
  const groups = Array.from({ length: Math.ceil(left.length / 3) }, (_, i) => left.slice(i * 3, i * 3 + 3));
  const results = await Promise.allSettled(groups.map((dates) => write(userId, dates)));
  for (const r of results) {
    if (r.status === "rejected") continue;
    for (const d of r.value) {
      await save(d.date, d, null);
      added++;
    }
  }
  const failed = results.find((r) => r.status === "rejected");
  if (failed) throw failed.reason;
  return { added, needsKey: false };
}

/** Writes one day, or replaces it, with a fresh idea or the owner's own story. False when nothing usable came back. */
export async function rewriteDay(userId: string, date: string, story?: string): Promise<boolean> {
  const [d] = await write(userId, [date], story);
  if (!d) return false;
  const data = { pillar: story ? "My story" : themeFor(date), topic: d.topic, captions: json(d.captions), comments: d.comments, media: json(d.media), posted: [] };
  // `starter` is left alone, so a replaced starter post isn't offered again.
  await prisma.contentDay.upsert({ where: { userId_date: { userId, date } }, create: { userId, date, ...data }, update: data });
  return true;
}

export async function setPosted(userId: string, date: string, platform: Platform, posted: boolean): Promise<void> {
  const day = await getDay(userId, date);
  if (!day) return;
  const others = day.posted.filter((p) => p !== platform);
  await prisma.contentDay.update({ where: { id: day.id }, data: { posted: posted ? [...others, platform] : others } });
}

export async function setCaption(userId: string, date: string, platform: Platform, text: string): Promise<void> {
  const day = await getDay(userId, date);
  if (!day) return;
  await prisma.contentDay.update({ where: { id: day.id }, data: { captions: json({ ...day.captions, [platform]: text }) } });
}
