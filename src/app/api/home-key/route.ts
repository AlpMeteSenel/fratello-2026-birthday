import { NextResponse } from "next/server";
import { sealCookieValue, secureCookieOptions } from "../secure-cookie";

type HomeKeyRequest = {
  key?: string;
};

const HOME_GATE_KEY = process.env.HOME_GATE_KEY ?? "NHKP-98-67GF";

export async function POST(request: Request) {
  const body = (await request.json()) as HomeKeyRequest;
  const key = body.key?.trim() ?? "";

  if (key === HOME_GATE_KEY) {
    const response = NextResponse.json({
      ok: true,
      message: "home unlocked",
    });
    response.cookies.set(
      "deadpixel_home",
      sealCookieValue("unlocked"),
      secureCookieOptions,
    );

    return response;
  }

  return NextResponse.json(
    {
      ok: false,
      message: "key rejected",
    },
    { status: 401 },
  );
}
