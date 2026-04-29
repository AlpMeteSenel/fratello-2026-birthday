import { NextResponse } from "next/server";
import { openCookieValue } from "../secure-cookie";

const BIRTHDAY_QUERY_PARAMS = {
  a: "f",
  e: "h",
  h: "j",
  k: "o",
  m: "n",
  t: "4",
};

function hasBirthdayQuery(search: string) {
  const params = new URLSearchParams(search);

  return Object.entries(BIRTHDAY_QUERY_PARAMS).every(
    ([key, value]) => params.get(key) === value,
  );
}

export async function POST(request: Request) {
  const body = (await request.json()) as { search?: string };
  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("deadpixel_home="))
    ?.slice("deadpixel_home=".length);
  const unlocked = openCookieValue(cookie) === "unlocked";

  if (!unlocked || !hasBirthdayQuery(body.search ?? "")) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
