import { NextRequest, NextResponse } from "next/server";

const HOME_PATH =
  "/v236ryc7snjkdfsgnjkksbf8723urjksfnkdbfıuy283uhrıjkbdsf7uhbj/home";

const COMMAND_LINE_AGENTS = /\b(curl|wget|httpie|python|powershell|fetch|libwww|go-http-client)\b/i;

export function middleware(request: NextRequest) {
  const pathname = decodeURIComponent(request.nextUrl.pathname);

  if (pathname !== HOME_PATH) {
    return NextResponse.next();
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  const accept = request.headers.get("accept") ?? "";
  const acceptsBrowserHtml = accept.includes("text/html") && accept.includes("application/xhtml+xml");

  if (COMMAND_LINE_AGENTS.test(userAgent) || !acceptsBrowserHtml) {
    return new NextResponse("failed user agent", {
      status: 403,
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }

  return NextResponse.next();
}
