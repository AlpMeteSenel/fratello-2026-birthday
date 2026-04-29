import { NextResponse } from "next/server";
import { openCookieValue, sealCookieValue, secureCookieOptions } from "../secure-cookie";

type Stage =
  | "cold"
  | "logged-in"
  | "diagnosed"
  | "patched"
  | "calibrated"
  | "dumped"
  | "morse"
  | "restored";

type Mood = "accepted" | "rejected" | "waiting";

type DeskObject =
  | "manual"
  | "drawer"
  | "router"
  | "analyzer"
  | "sticky"
  | "nfc"
  | "printer";

type TerminalRequest = {
  command?: string;
};

type TerminalSession = {
  stage: Stage;
  pendingSudo?: string;
  cwd?: string;
};

const LOGIN_USER = process.env.PUZZLE_LOGIN_USER ?? "ali";
const LOGIN_PASSWORD = process.env.PUZZLE_LOGIN_PASSWORD ?? "v3r8-scrEt-c0DE-D0-MoT-sH4RE";
const ADMIN_PASSWORD = process.env.PUZZLE_ADMIN_PASSWORD ?? "S3crat";
const PASSWORD_FILE = "/user/admin/password";
const NFC_PROFILE = process.env.PUZZLE_NFC_PROFILE ?? "deadpixel-v4";
const QR_PATCH = ["a=f", "e=h", "h=j", "k=o", "m=n", "t=4"];
const FINAL_KEY = process.env.PUZZLE_FINAL_KEY ?? "restore";
const MORSE_TEXT = ".-. / . / ... / - / --- / .-. / .";
const HOME_GATE_KEY = process.env.HOME_GATE_KEY ?? "NHKP-98-67GF";
const FIRST_COMMAND_PATH =
  "/v236ryc7snjkdfsgnjkksbf8723urjksfnkdbfıuy283uhrıjkbdsf7uhbj/home";
const TERMINAL_COOKIE = "deadpixel_terminal";
const HELP_TEXT = [
  "available:",
  "  help",
  "  ls [path]",
  "  pwd",
  "  whoami",
  "  echo <text>",
  "  cd <path>",
  "  cat <file>",
  "  curl <url>",
  "  clear",
].join("\n");
const PASSWORD_FILE_OUTPUT = [
  "vault: /user/admin/password",
  HOME_GATE_KEY,
].join("\n");
const DIRECTORY_LISTINGS: Record<string, string[]> = {
  "/": ["home", "user", "var", "mnt", "proc"],
  "/home": ["ali", "bro"],
  "/home/ali": ["Desktop", "Documents"],
  "/home/bro": ["output.txt"],
  "/user": ["admin"],
  "/user/admin": ["password"],
  "/var": ["log"],
  "/var/log": ["deadpixel"],
  "/var/log/deadpixel": ["agent.log"],
};

function normalizePatch(command: string) {
  return command
    .replace(/^patch\s+/i, "")
    .replaceAll("&", " ")
    .split(/\s+/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .sort();
}

function hasCorrectPatch(command: string) {
  const expected = [...QR_PATCH].sort().join("|");
  return normalizePatch(command).join("|") === expected;
}

function baseResponse(
  stage: Stage,
  mood: Mood,
  signal: string,
  extras: {
    focus?: DeskObject;
    morseText?: string;
    displayOutput?: string;
    needsSudoPassword?: boolean;
    secretOutput?: boolean;
  } = {},
) {
  return NextResponse.json({
    stage,
    mood,
    signal,
    ...extras,
  });
}

function isStage(value: unknown): value is Stage {
  return (
    value === "cold" ||
    value === "logged-in" ||
    value === "diagnosed" ||
    value === "patched" ||
    value === "calibrated" ||
    value === "dumped" ||
    value === "morse" ||
    value === "restored"
  );
}

function readCookie(request: Request, name: string) {
  return request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function encodeSession(session: TerminalSession) {
  return Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
}

function decodeSession(value: string): TerminalSession | null {
  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as TerminalSession;
    if (!isStage(parsed.stage)) return null;
    const cwd = typeof parsed.cwd === "string" && isKnownDirectory(parsed.cwd)
      ? parsed.cwd
      : undefined;

    return {
      stage: parsed.stage,
      pendingSudo: parsed.pendingSudo === PASSWORD_FILE ? PASSWORD_FILE : undefined,
      cwd,
    };
  } catch {
    return null;
  }
}

function isKnownDirectory(path: string) {
  return Object.hasOwn(DIRECTORY_LISTINGS, path);
}

function defaultCwd(stage: Stage) {
  return unlocked(stage) ? "/home/ali" : "/login";
}

function canonicalizeAbsolutePath(path: string) {
  const parts: string[] = [];

  for (const part of path.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      parts.pop();
      continue;
    }
    parts.push(part);
  }

  return `/${parts.join("/")}`;
}

function resolvePath(cwd: string, path: string) {
  if (!path || path === ".") return cwd;
  if (path === "~") return "/home/ali";

  const rawPath = path.startsWith("/")
    ? path
    : `${cwd === "/" ? "" : cwd}/${path}`;

  return canonicalizeAbsolutePath(rawPath);
}

function parseListingTarget(value: string) {
  const parts = value.trim().split(/\s+/).slice(1);
  const target = parts.find((part) => !part.startsWith("-"));

  return target ?? ".";
}

function readSession(request: Request): TerminalSession {
  const opened = openCookieValue(readCookie(request, TERMINAL_COOKIE));
  if (!opened) return { stage: "cold" };

  return decodeSession(opened) ?? { stage: "cold" };
}

function unlocked(stage: Stage) {
  return stage !== "cold";
}

export async function POST(request: Request) {
  const body = (await request.json()) as TerminalRequest;
  const session = readSession(request);
  const stage = session.stage;
  const cwd = session.cwd ?? defaultCwd(stage);
  const value = body.command?.trim() ?? "";
  const lower = value.toLowerCase();
  const sudoTarget = session.pendingSudo;

  function response(
    nextStage: Stage,
    mood: Mood,
    signal: string,
    extras: Parameters<typeof baseResponse>[3] = {},
    nextCwd = cwd,
  ) {
    const nextSession: TerminalSession = {
      stage: nextStage,
      pendingSudo: extras.needsSudoPassword ? PASSWORD_FILE : undefined,
      cwd: isKnownDirectory(nextCwd) ? nextCwd : defaultCwd(nextStage),
    };
    const reply = baseResponse(nextStage, mood, signal, extras);
    reply.cookies.set(
      TERMINAL_COOKIE,
      sealCookieValue(encodeSession(nextSession)),
      secureCookieOptions,
    );

    return reply;
  }

  if (!value) {
    return response(stage, "waiting", "NO INPUT");
  }

  if (sudoTarget === PASSWORD_FILE) {
    if (value === ADMIN_PASSWORD) {
      return response(stage, "accepted", "ROOT BUFFER", {
        displayOutput: PASSWORD_FILE_OUTPUT,
        secretOutput: true,
      });
    }

    return response(stage, "rejected", "SUDO RED", {
      displayOutput: "sudo: authentication failure",
    });
  }

  if (lower === "help" || lower === "--help") {
    return response(stage, "waiting", "HELP BUFFER", {
      displayOutput: HELP_TEXT,
    });
  }

  if (lower === "pwd") {
    return response(stage, "accepted", "PWD OK", {
      displayOutput: unlocked(stage) ? cwd : "/login",
    });
  }

  if (lower === "whoami") {
    return response(stage, "accepted", "USER OK", {
      displayOutput: unlocked(stage) ? "ali" : "unknown",
    });
  }

  if (lower === "uname" || lower === "uname -a") {
    return response(stage, "accepted", "KERNEL OK", {
      displayOutput: "DeadpixelOS px-04 4.04.0-broken #1",
    });
  }

  if (lower.startsWith("echo ")) {
    return response(stage, "accepted", "ECHO OK", {
      displayOutput: value.slice(5),
    });
  }

  if (lower === "cd" || lower === "cd ~") {
    return response(stage, unlocked(stage) ? "accepted" : "rejected", unlocked(stage) ? "CWD OK" : "LOCKED BIOS", {
      displayOutput: unlocked(stage) ? "/home/ali" : "cd: session locked",
    }, "/home/ali");
  }

  if (lower.startsWith("cd ")) {
    if (!unlocked(stage)) {
      return response(stage, "rejected", "LOCKED BIOS", {
        displayOutput: "cd: session locked",
      });
    }

    const target = value.slice(3).trim();
    const nextCwd = resolvePath(cwd, target);

    if (!isKnownDirectory(nextCwd)) {
      return response(stage, "rejected", "NO DIR", {
        displayOutput: `cd: ${target}: no such directory`,
      });
    }

    return response(stage, "accepted", "CWD OK", {
      displayOutput: nextCwd,
    }, nextCwd);
  }

  if (lower === "clear") {
    return response(stage, "accepted", "CLEAR", {
      displayOutput: "__CLEAR__",
    });
  }

  if (lower.startsWith("curl ") && lower.includes(FIRST_COMMAND_PATH)) {
    return response(stage, "rejected", "AGENT RED", {
      displayOutput: "failed user agent",
    });
  }

  if (lower.startsWith("curl ")) {
    return response(stage, unlocked(stage) ? "rejected" : "rejected", unlocked(stage) ? "NET DARK" : "LOCKED BIOS", {
      displayOutput: unlocked(stage)
        ? "curl: network route refused"
        : "curl: session locked",
    });
  }

  if (lower === "ls" || lower.startsWith("ls ")) {
    if (!unlocked(stage)) {
      return response(stage, "rejected", "LOCKED BIOS", {
        displayOutput: "ls: cannot open directory '.': session locked",
      });
    }

    const target = parseListingTarget(value);
    const directory = resolvePath(cwd, target);
    const listing = DIRECTORY_LISTINGS[directory];

    if (!listing) {
      return response(stage, "rejected", "NO DIR", {
        displayOutput: `ls: ${target}: no such directory`,
      });
    }

    return response(stage, "accepted", "DIR OK", {
      displayOutput: listing.join("\n"),
    });
  }

  if (lower.startsWith("login ")) {
    const [, username = "", password = ""] = value.match(/^login\s+(\S+)\s+(.+)$/i) ?? [];
    if (username.toLowerCase() === LOGIN_USER && password === LOGIN_PASSWORD) {
      return response(stage === "cold" ? "logged-in" : stage, "accepted", "BIOS TRUST", {}, "/home/ali");
    }

    return response(stage, "rejected", "AUTH RED");
  }

  if (lower.startsWith("sudo cat ")) {
    const target = resolvePath(cwd, value.slice(9).trim());

    if (target === PASSWORD_FILE) {
      if (stage === "cold") {
        return response(stage, "rejected", "LOCKED BIOS", {
          displayOutput: "sudo: session locked",
        });
      }

      return response(stage, "waiting", "SUDO ASK", {
        displayOutput: "[sudo] password for admin:",
        needsSudoPassword: true,
      });
    }

    return response(stage, "rejected", unlocked(stage) ? "SUDO DENIED" : "LOCKED BIOS", {
      displayOutput: unlocked(stage)
        ? `sudo: cat: ${value.slice(9).trim()}: no elevated rule`
        : "sudo: session locked",
    });
  }

  if (lower.startsWith("cat ")) {
    const target = resolvePath(cwd, value.slice(4).trim());

    if (target === PASSWORD_FILE) {
      if (stage === "cold") {
        return response(stage, "rejected", "LOCKED BIOS", {
          displayOutput: "cat: session locked",
        });
      }

      return response(stage, "rejected", "PERMISSION RED", {
        displayOutput: `cat: ${target}: access denied`,
      });
    }

    if (target === "/home/bro/output.txt") {
      if (stage !== "calibrated") {
        return response(stage, "rejected", "FRAMEBUFFER SEALED");
      }

      return response("dumped", "accepted", "COLOR PAYLOAD");
    }

    return response(stage, "rejected", unlocked(stage) ? "NO FILE" : "LOCKED BIOS", {
      displayOutput: unlocked(stage)
        ? `cat: ${value.slice(4)}: no such file or access is blocked`
        : "cat: session locked",
    });
  }

  if (lower === "diagnose" || lower === "diag display" || lower === "diagnose display") {
    if (stage === "cold") {
      return response(stage, "rejected", "LOCKED BIOS");
    }

    return response(stage === "logged-in" ? "diagnosed" : stage, "accepted", "RGB FAULT");
  }

  if (lower.startsWith("patch ")) {
    if (stage !== "diagnosed") {
      return response(stage, "rejected", "PATCH PORT CLOSED");
    }

    if (hasCorrectPatch(value)) {
      return response("patched", "accepted", "WIREMAP OK");
    }

    return response(stage, "rejected", "WIREMAP DRIFT");
  }

  if (lower.startsWith("calibrate")) {
    if (stage !== "patched") {
      return response(stage, "rejected", "NO PATCH MAP");
    }

    if (lower.includes(NFC_PROFILE)) {
      return response("calibrated", "accepted", "BGR LOCK");
    }

    return response(stage, "rejected", "PROFILE MISS");
  }

  if (lower === "dump /home/bro/output.txt --mode color") {
    if (stage !== "dumped") {
      return response(stage, "rejected", "NO COLOR BUFFER");
    }

    return response(stage, "accepted", "ANALYZER READY", { focus: "analyzer" });
  }

  if (lower === "morse final" || lower === "morse --read case-led") {
    if (stage !== "dumped") {
      return response(stage, "rejected", "NO LED CLOCK");
    }

    return response("morse", "accepted", "CASE LED SPEAKS", {
      morseText: MORSE_TEXT,
    });
  }

  if (lower === `restore --key ${FINAL_KEY}`) {
    if (stage !== "morse") {
      return response(stage, "rejected", "RESTORE BUS DARK");
    }

    return response("restored", "accepted", "DISPLAY RESTORED", {
      morseText: MORSE_TEXT,
    });
  }

  return response(stage, "rejected", "BAD OPCODE");
}
