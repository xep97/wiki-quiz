import { NextResponse } from "next/server";

// Fetch several random Wikipedia pages
async function fetchRandomPages(limit = 8) {
  const params = new URLSearchParams({
    action: "query",
    generator: "random",
    grnnamespace: "0",
    grnlimit: String(limit),
    prop: "extracts|pageimages",
    exintro: "1",
    explaintext: "1",
    pithumbsize: "300",
    format: "json",
    origin: "*"
  });

  const url = "https://en.wikipedia.org/w/api.php?" + params.toString();
  const res = await fetch(url);
  const json = await res.json();
  if (!json.query || !json.query.pages) return [];
  return Object.values(json.query.pages);
}

function sanitizeSnippet(text, title) {
  if (!text) return "";
  const re = new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  let out = text.replace(re, "_____");
  if (out.length > 250) out = out.slice(0, 250) + "...";
  return out;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

export async function GET() {
  const pages = await fetchRandomPages(10);

  if (pages.length < 4) {
    return NextResponse.json({ error: "Not enough pages" }, { status: 500 });
  }

  const target = pages[Math.floor(Math.random() * pages.length)];
  const targetTitle = target.title;

  const distractors = pages
    .filter(p => p.pageid !== target.pageid)
    .map(p => p.title);

  shuffle(distractors);

  const choices = [targetTitle, ...distractors.slice(0, 3)];
  shuffle(choices);

  return NextResponse.json({
    questionText: sanitizeSnippet(target.extract || "", targetTitle),
    choices,
    answer: targetTitle,
    answerIndex: choices.indexOf(targetTitle),
    thumbnail: target.thumbnail?.source || null,
    pageUrl: `https://en.wikipedia.org/?curid=${target.pageid}`
  });
}
