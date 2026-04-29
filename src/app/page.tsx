"use client";

import { CSSProperties, useEffect, useMemo, useState } from "react";

type Stage =
  | "cold"
  | "logged-in"
  | "diagnosed"
  | "patched"
  | "calibrated"
  | "dumped"
  | "morse"
  | "restored";

type LedState = "off" | "red" | "amber" | "green" | "blue" | "white";

type TerminalLine = {
  id: number;
  kind: "command" | "output" | "secret";
  text: string;
};

type ActiveInput = "username" | "password" | "command" | null;

const keyboardRows = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "back"],
  ["tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
  ["caps", "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "enter"],
  ["shift", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "shift"],
  ["left", "down", "space", "up", "right"],
];

const shiftedKeys: Record<string, string> = {
  "`": "~",
  "1": "!",
  "2": "@",
  "3": "#",
  "4": "$",
  "5": "%",
  "6": "^",
  "7": "&",
  "8": "*",
  "9": "(",
  "0": ")",
  "-": "_",
  "=": "+",
  "[": "{",
  "]": "}",
  ";": ":",
  "'": "\"",
  ",": "<",
  ".": ">",
  "/": "?",
};

const FIRST_MEMORY_PATH =
  "/v236ryc7snjkdfsgnjkksbf8723urjksfnkdbfıuy283uhrıjkbdsf7uhbj/home";

function nextId() {
  return Math.round(Date.now() + Math.random() * 1000);
}

function partyStyle(values: Record<string, string | number>) {
  return values as CSSProperties;
}

function CelebrationEffects() {
  return (
    <>
      <div className="confetti-field" aria-hidden="true">
        {Array.from({ length: 90 }).map((_, index) => (
          <span
            className="confetti-piece"
            key={`confetti-${index}`}
            style={partyStyle({
              "--x": `${(index * 37) % 100}%`,
              "--delay": `${(index % 24) * -0.18}s`,
              "--fall": `${4.8 + (index % 9) * 0.28}s`,
              "--hue": `${(index * 43) % 360}deg`,
              "--size": `${0.28 + (index % 5) * 0.06}rem`,
              "--drift": `${index % 2 === 0 ? "1" : "-1"}`,
            })}
          />
        ))}
      </div>
      <div className="firework-field" aria-hidden="true">
        {Array.from({ length: 9 }).map((_, index) => (
          <span
            className="firework-burst"
            key={`firework-${index}`}
            style={partyStyle({
              "--x": `${12 + ((index * 23) % 78)}%`,
              "--y": `${10 + ((index * 17) % 48)}%`,
              "--delay": `${index * 0.42}s`,
              "--hue": `${(index * 58) % 360}deg`,
            })}
          />
        ))}
      </div>
      <div className="balloon-field" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, index) => (
          <span
            className="party-balloon"
            key={`balloon-${index}`}
            style={partyStyle({
              "--x": `${3 + ((index * 19) % 94)}%`,
              "--delay": `${index * -0.55}s`,
              "--float": `${7 + (index % 5) * 0.7}s`,
              "--hue": `${(index * 31 + 20) % 360}deg`,
            })}
          />
        ))}
      </div>
      <div className="party-lights" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, index) => (
          <span key={`light-${index}`} />
        ))}
      </div>
      <div className="party-streamers" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, index) => (
          <span
            key={`streamer-${index}`}
            style={partyStyle({
              "--x": `${(index * 11) % 100}%`,
              "--delay": `${index * -0.22}s`,
              "--hue": `${(index * 67) % 360}deg`,
            })}
          />
        ))}
      </div>
    </>
  );
}

type TerminalResponse = {
  stage: Stage;
  mood: "accepted" | "rejected" | "waiting";
  signal: string;
  morseText?: string;
  displayOutput?: string;
  needsSudoPassword?: boolean;
  secretOutput?: boolean;
};

const stickyNotes = [
  { id: "note-user", tone: "gold", kicker: "user:", main: "ali" },
  { id: "note-quote-a", tone: "teal", kicker: "note", main: "look closer" },
] as const;

type StickyNote = (typeof stickyNotes)[number];
type InspectObject = "blueprint" | StickyNote["id"];

function BlueprintClue({ large = false }: { large?: boolean }) {
  return (
    <span className={`blueprint-art ${large ? "large" : ""}`}>
      <svg className="blueprint-svg" viewBox="0 0 420 260" aria-hidden="true">
        <g className="blueprint-soft-lines">
          <path d="M75 126 L118 86 L352 88 L300 126 Z" />
          <path d="M300 126 L352 88 L352 168 L300 205 Z" />
          <path d="M75 126 L300 126 L300 205 L75 205 Z" />
        </g>
        <g className="blueprint-box-lines">
          <path d="M108 107 L326 101" />
          <path d="M75 126 L118 86 L352 88 L300 126 Z" />
          <path d="M75 126 L300 126 L300 205 L75 205 Z" />
          <path d="M300 126 L352 88 L352 168 L300 205 Z" />
          <path d="M75 205 L300 205" />
          <path d="M352 88 L376 111 L376 177 L352 168" />
          <path d="M300 126 L376 111" />
          <path d="M300 205 L376 177" />
          <path d="M118 86 L108 107 L326 101 L352 88" />
          <path d="M129 50 L342 43 L326 101 L108 107 Z" />
          <path d="M108 107 L75 126" />
          <path d="M326 101 L300 126" />
        </g>
        <g className="blueprint-qr-mark" transform="translate(174 58) skewX(-15) rotate(-2)">
          <rect className="qr-base" x="0" y="0" width="72" height="54" />
          <rect className="qr-finder" x="7" y="7" width="15" height="15" />
          <rect className="qr-finder" x="50" y="7" width="15" height="15" />
          <rect className="qr-finder" x="7" y="32" width="15" height="15" />
          <rect className="qr-module" x="29" y="8" width="5" height="5" />
          <rect className="qr-module" x="38" y="8" width="4" height="4" />
          <rect className="qr-module" x="30" y="18" width="12" height="4" />
          <rect className="qr-module" x="46" y="28" width="5" height="5" />
          <rect className="qr-module" x="57" y="29" width="7" height="4" />
          <rect className="qr-module" x="28" y="31" width="5" height="14" />
          <rect className="qr-module" x="38" y="35" width="5" height="5" />
          <rect className="qr-module" x="48" y="41" width="15" height="5" />
          <rect className="qr-module" x="59" y="35" width="5" height="5" />
        </g>
        <g className="blueprint-nfc-mark" transform="translate(100 161)">
          <rect x="0" y="-15" width="14" height="30" rx="7" />
          <path d="M31 -12 C41 -3 41 3 31 12" />
          <path d="M51 -20 C67 -6 67 6 51 20" />
        </g>
      </svg>
    </span>
  );
}

function StickyNoteClue({ note, large = false }: { note: StickyNote; large?: boolean }) {
  return (
    <span className={`sticky-note-art ${large ? "large" : ""}`}>
      <span>{note.kicker}</span>
      <strong>{note.main}</strong>
    </span>
  );
}

export default function Home() {
  const [stage, setStage] = useState<Stage>("cold");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [command, setCommand] = useState("");
  const [activeInput, setActiveInput] = useState<ActiveInput>("username");
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [shiftOn, setShiftOn] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([]);
  const [awaitingSudoPassword, setAwaitingSudoPassword] = useState(false);
  const [commandCursor, setCommandCursor] = useState(0);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [morseText, setMorseText] = useState("......");
  const [ledFlash, setLedFlash] = useState(false);
  const [birthdayReveal, setBirthdayReveal] = useState(false);
  const [inspectObject, setInspectObject] = useState<InspectObject | null>(null);

  useEffect(() => {
    const search = window.location.search;
    let cancelled = false;

    async function resolveBirthdayReveal() {
      if (!search) {
        return;
      }

      try {
        const response = await fetch("/api/birthday-reveal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ search }),
        });

        if (!cancelled && response.ok) {
          window.history.replaceState(null, "", "/");
          setBirthdayReveal(true);
          setStage("restored");
          setActiveInput(null);
          setKeyboardOpen(false);
          return;
        }
      } catch {
        // Fall through to the normal query redirect.
      }

      if (!cancelled) {
        window.location.replace("/");
      }
    }

    resolveBirthdayReveal();

    return () => {
      cancelled = true;
    };
  }, []);

  const progress = useMemo(
    () => ({
      login: stage !== "cold",
      diagnose:
        stage === "diagnosed" ||
        stage === "patched" ||
        stage === "calibrated" ||
        stage === "dumped" ||
        stage === "morse" ||
        stage === "restored",
      patch:
        stage === "patched" ||
        stage === "calibrated" ||
        stage === "dumped" ||
        stage === "morse" ||
        stage === "restored",
      calibrate:
        stage === "calibrated" ||
        stage === "dumped" ||
        stage === "morse" ||
        stage === "restored",
      dump: stage === "dumped" || stage === "morse" || stage === "restored",
      morse: stage === "morse" || stage === "restored",
      restore: stage === "restored",
    }),
    [stage],
  );

  const leds: LedState[] = [
    progress.login ? "green" : "off",
    progress.diagnose ? "blue" : "off",
    progress.patch ? "green" : "off",
    progress.calibrate ? "white" : "off",
    progress.dump ? "amber" : "off",
    progress.restore ? "green" : progress.morse ? "blue" : "off",
  ];

  function addTerminalLine(kind: TerminalLine["kind"], text: string) {
    setTerminalLines((current) => [
      ...current.slice(-48),
      { id: nextId(), kind, text },
    ]);
  }

  function firstMemoryCommand() {
    const configuredDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN;
    const browserDomain =
      typeof window === "undefined" ? "" : window.location.origin;
    const baseDomain = configuredDomain || browserDomain || "http://localhost:3000";

    return `curl ${baseDomain}${FIRST_MEMORY_PATH}`;
  }

  function applyTerminalResult(result: TerminalResponse) {
    setStage(result.stage);
    setLoginMessage(result.stage === "cold" ? result.signal.toLowerCase() : "");
    if (result.morseText) setMorseText(result.morseText);
    if (result.displayOutput) {
      if (result.displayOutput === "__CLEAR__") {
        setTerminalLines([]);
      } else {
        addTerminalLine(result.secretOutput ? "secret" : "output", result.displayOutput);
      }
    }
    if (result.needsSudoPassword) {
      setAwaitingSudoPassword(true);
    } else if (awaitingSudoPassword) {
      setAwaitingSudoPassword(false);
    }
    setLedFlash(true);
    window.setTimeout(() => setLedFlash(false), 650);
  }

  async function handleCommand(rawCommand: string) {
    const value = rawCommand.trim();

    if (!value) {
      return;
    }

    if (stage !== "cold") {
      addTerminalLine("command", awaitingSudoPassword ? "********" : value);
      if (!awaitingSudoPassword) {
        setCommandHistory((current) => [
          ...current,
          value,
        ].slice(-16));
      }
      setHistoryIndex(null);
    }

    try {
      const response = await fetch("/api/terminal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: value, stage }),
      });

      if (!response.ok) {
        throw new Error("terminal route failed");
      }

      const result = (await response.json()) as TerminalResponse;
      const wasLoginAttempt = stage === "cold" && value.toLowerCase().startsWith("login ");
      applyTerminalResult(result);
      if (wasLoginAttempt && result.stage !== "cold") {
        setTerminalOpen(false);
        setActiveInput(null);
        setCommandHistory([firstMemoryCommand()]);
        setHistoryIndex(null);
        setCommandCursor(0);
        setTerminalLines([
          {
            id: nextId(),
            kind: "output",
            text: "deadpixel session restored",
          },
        ]);
      } else if (result.stage !== "cold") {
        setActiveInput("command");
      }
    } catch {
      applyTerminalResult({
        stage,
        mood: "rejected",
        signal: "LOCAL BUS DEAD",
      });
    }
  }

  function setActiveValue(nextValue: string) {
    if (activeInput === "username") {
      setUsername(nextValue);
      setLoginMessage("");
    }
    if (activeInput === "password") {
      setPassword(nextValue);
      setLoginMessage("");
    }
    if (activeInput === "command") {
      setCommand(nextValue);
      setCommandCursor((current) => Math.min(current, nextValue.length));
    }
  }

  function getActiveValue() {
    if (activeInput === "username") return username;
    if (activeInput === "password") return password;
    if (activeInput === "command") return command;
    return "";
  }

  function getActiveDisplayValue() {
    if (activeInput === "password") {
      return password ? "•".repeat(password.length) : "empty";
    }

    if (activeInput === "command" && awaitingSudoPassword) {
      return command ? "•".repeat(command.length) : "password";
    }

    return getActiveValue() || "empty";
  }

  function submitActiveInput() {
    if (stage === "cold") {
      handleCommand(`login ${username} ${password}`);
      return;
    }

    handleCommand(command);
    setCommand("");
    setCommandCursor(0);
  }

  function recallHistory(direction: "previous" | "next") {
    if (activeInput !== "command" || commandHistory.length === 0) return;

    if (direction === "previous") {
      const nextIndex =
        historyIndex === null
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
      const nextCommand = commandHistory[nextIndex] ?? "";
      setHistoryIndex(nextIndex);
      setCommand(nextCommand);
      setCommandCursor(nextCommand.length);
      return;
    }

    if (historyIndex === null) return;

    const nextIndex = historyIndex + 1;
    if (nextIndex >= commandHistory.length) {
      setHistoryIndex(null);
      setCommand("");
      setCommandCursor(0);
      return;
    }

    const nextCommand = commandHistory[nextIndex] ?? "";
    setHistoryIndex(nextIndex);
    setCommand(nextCommand);
    setCommandCursor(nextCommand.length);
  }

  function moveCommandCursor(direction: "left" | "right") {
    if (activeInput !== "command") return;
    setCommandCursor((current) => {
      if (direction === "left") return Math.max(0, current - 1);
      return Math.min(command.length, current + 1);
    });
  }

  function insertCharacter(character: string) {
    const currentValue = getActiveValue();

    if (activeInput !== "command") {
      setActiveValue(`${currentValue}${character}`.slice(0, 96));
      return;
    }

    const nextValue = `${currentValue.slice(0, commandCursor)}${character}${currentValue.slice(commandCursor)}`.slice(0, 96);
    setCommand(nextValue);
    setCommandCursor((current) => Math.min(current + character.length, nextValue.length));
    setHistoryIndex(null);
  }

  function pressVirtualKey(key: string) {
    if (!activeInput) return;

    if (key === "shift" || key === "caps") {
      setShiftOn((current) => !current);
      return;
    }

    if (key === "tab") {
      if (stage === "cold") {
        setActiveInput(activeInput === "username" ? "password" : "username");
      }
      return;
    }

    if (key === "enter") {
      setKeyboardOpen(false);
      submitActiveInput();
      return;
    }

    if (key === "left" || key === "right") {
      moveCommandCursor(key);
      return;
    }

    if (key === "up" || key === "down") {
      recallHistory(key === "up" ? "previous" : "next");
      return;
    }

    const currentValue = getActiveValue();

    if (key === "back") {
      if (activeInput !== "command") {
        setActiveValue(currentValue.slice(0, -1));
        return;
      }

      if (commandCursor === 0) return;
      const nextValue = `${currentValue.slice(0, commandCursor - 1)}${currentValue.slice(commandCursor)}`;
      setCommand(nextValue);
      setCommandCursor((current) => Math.max(0, current - 1));
      setHistoryIndex(null);
      return;
    }

    let nextCharacter = key === "space" ? " " : key;
    if (shiftOn && key.length === 1) {
      nextCharacter = shiftedKeys[key] ?? key.toUpperCase();
      setShiftOn(false);
    }
    insertCharacter(nextCharacter);
  }

  function selectInput(input: ActiveInput) {
    setActiveInput(input);
    if (input === "command") {
      setCommandCursor(command.length);
    }
    setKeyboardOpen(false);
  }

  function openKeyboard() {
    if (activeInput) setKeyboardOpen(true);
  }

  function openTerminal() {
    setTerminalOpen(true);
    setActiveInput("command");
    setCommandCursor(command.length);
  }

  function keyLabel(key: string) {
    if (shiftOn && key.length === 1) return shiftedKeys[key] ?? key.toUpperCase();
    return key;
  }

  const inspectedStickyNote = stickyNotes.find((note) => note.id === inspectObject);

  function renderCommandInput() {
    const displayValue = awaitingSudoPassword ? "•".repeat(command.length) : command;
    const beforeCursor = displayValue.slice(0, commandCursor);
    const atCursor = displayValue[commandCursor] ?? "";
    const afterCursor = displayValue.slice(commandCursor + (atCursor ? 1 : 0));

    return (
      <>
        <span>$</span>
        {displayValue ? (
          <span className="command-edit-buffer">
            {beforeCursor}
            <span className="command-cursor">{atCursor || " "}</span>
            {afterCursor}
          </span>
        ) : (
          <span className="command-placeholder">
            {awaitingSudoPassword ? "password" : "command"}
          </span>
        )}
      </>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#0c0d10] text-[#f4efe4]">
      <section className="room-shell" aria-label="Broken developer desk CTF">
        <div className="menu-button" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="room-backdrop">
          <div className="window-view" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="wall-grid" />
          <div className="shelf">
            <span />
            <span />
            <span />
          </div>
          <div className="wall-panel left-panel" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="wall-panel right-panel" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="plant" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="desk-lamp" aria-hidden="true">
            <span className="lamp-arm" />
            <span className="lamp-head" />
            <span className="lamp-glow" />
          </div>
          <div
            className="room-object router-object"
            role="img"
            aria-label="Warm router"
          >
            <span className="router-light" />
          </div>
        </div>

        <div
          className="room-object sticky-object"
          aria-label="Sticky notes"
        >
          {stickyNotes.map((note) => (
            <button
              className={`sticky-note sticky-note-${note.tone}`}
              key={note.id}
              type="button"
              onClick={() => setInspectObject(note.id)}
              aria-label="Inspect sticky note"
            >
              <StickyNoteClue note={note} />
            </button>
          ))}
        </div>

        <div className="desk-layout">
          <div className="left-tools">
            <div
              className="desk-prop manual"
              role="img"
              aria-label="Service manual"
            >
              <span className="notebook-line" />
              <span className="notebook-line short" />
              <span className="notebook-ring" />
            </div>
            <div
              className="desk-prop nfc-pad"
              role="img"
              aria-label="Ceramic NFC pad"
            >
              <span className="nfc-ring" />
              <span className="nfc-dot" />
            </div>
            <div
              className={`desk-prop analyzer ${progress.dump ? "awake" : ""}`}
              role="img"
              aria-label="Signal analyzer"
            >
              <span className="scope-line" />
              <span className="scope-readout">
                {progress.dump ? "SYNC" : "IDLE"}
              </span>
            </div>
          </div>

          <div className="computer-stack">
            <div className={`monitor monitor-${stage}`}>
              <div className="monitor-bezel">
                <div className="screen">
                  {stage === "restored" ? (
                    birthdayReveal ? (
                      <div className="restored-output birthday-restored-output">
                        <CelebrationEffects />
                        <div className="birthday-message">
                          <p>display pipeline fixed</p>
                          <strong>happy birthday</strong>
                          <span>TEBRİKLER, ABİCİK</span>
                          <em>FRATELLOOOO</em>
                        </div>
                      </div>
                    ) : (
                      <div className="restored-output">
                        <p>SYSTEM RESTORED</p>
                        <strong>HAPPY BIRTHDAY</strong>
                        <span>FRATELLOOOO</span>
                      </div>
                    )
                  ) : (
                    <>
                      <div className="buried-login">
                        <div className="login-mark" />
                        {stage === "cold" ? (
                          <div className="login-panel">
                            <span className="login-title">deadpixel os</span>
                            <button
                              className={`login-field ${
                                activeInput === "username" ? "selected" : ""
                              }`}
                              type="button"
                              onClick={() => selectInput("username")}
                            >
                              {username || "user"}
                            </button>
                            <button
                              className={`login-field dim ${
                                activeInput === "password" ? "selected" : ""
                              }`}
                              type="button"
                              onClick={() => selectInput("password")}
                            >
                              {password ? "•".repeat(password.length) : "pass"}
                            </button>
                            <span className="login-message" aria-live="polite">
                              {loginMessage}
                            </span>
                          </div>
                        ) : (
                          <div className="desktop-shell">
                            <div className="desktop-topbar">
                              <span>deadpixel</span>
                              <span>px-04</span>
                            </div>
                            <button
                              className="desktop-shortcut terminal-shortcut"
                              type="button"
                              onClick={openTerminal}
                              aria-label="Open terminal"
                            >
                              <span className="shortcut-icon" />
                              <span>terminal</span>
                            </button>
                            <div className="desktop-dock" aria-hidden="true">
                              <span />
                              <span />
                              <span />
                            </div>
                            {terminalOpen ? (
                              <section className="desktop-terminal-window">
                                <div className="terminal-titlebar">
                                  <span>terminal</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTerminalOpen(false);
                                      setActiveInput(null);
                                    }}
                                  >
                                    x
                                  </button>
                                </div>
                                <div className="terminal-output">
                                  {terminalLines.map((line) => (
                                    <pre
                                      className={`terminal-line terminal-${line.kind}-line`}
                                      key={line.id}
                                    >
                                      {line.kind === "command"
                                        ? `$ ${line.text}`
                                        : line.text}
                                    </pre>
                                  ))}
                                </div>
                                <button
                                  className={`screen-command-input ${
                                    activeInput === "command" ? "selected" : ""
                                  }`}
                                  type="button"
                                  onClick={() => selectInput("command")}
                                >
                                  {renderCommandInput()}
                                </button>
                              </section>
                            ) : null}
                          </div>
                        )}
                      </div>
                      <div className="damage-bars" />
                      <div className="scanlines" />
                      <div className="dead-pixels" />
                      {progress.dump ? (
                        <div className="color-payload" aria-hidden="true">
                          {Array.from({ length: 48 }).map((_, index) => (
                            <span key={index} />
                          ))}
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
              <div className="monitor-neck" />
              <div className="monitor-foot" />
            </div>

          </div>

          <aside className="pc-tower" aria-label="PC case feedback LEDs">
            <div className="tower-grill" />
            <div className="tower-label">PX-04</div>
            <div className="led-bank">
              {leds.map((led, index) => (
                <span
                  key={`${led}-${index}`}
                  className={`case-led led-${led} ${ledFlash ? "flash" : ""} ${
                    stage === "morse" && index === 5 ? "morse-led" : ""
                  }`}
                />
              ))}
            </div>
            <div className="morse-readout">
              {stage === "morse" || stage === "restored" ? morseText : "......"}
            </div>
          </aside>
        </div>

        <div className="desk-surface">
          <button
            className="box-blueprint"
            type="button"
            onClick={() => setInspectObject("blueprint")}
            aria-label="Inspect box blueprint"
          >
            <BlueprintClue />
          </button>
          <div
            className={`drawer ${progress.login ? "awake" : ""}`}
            role="img"
            aria-label="Desk drawer"
          >
            <span />
          </div>
          <div
            className="printer"
            role="img"
            aria-label="White plastic slab"
          >
            <span className="printer-rail" />
            <span className="qr-slab" />
          </div>
          <button
            className={`keyboard ${activeInput ? "armed" : ""}`}
            type="button"
            onClick={openKeyboard}
            aria-label="Open desk keyboard"
          >
            {Array.from({ length: 34 }).map((_, index) => (
              <span key={index} />
            ))}
          </button>
        </div>

        {inspectObject ? (
          <div
            className="clue-inspect-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Clue inspection"
            onClick={() => setInspectObject(null)}
          >
            <div className="clue-inspect-stage" onClick={(event) => event.stopPropagation()}>
              <button
                className="clue-inspect-close"
                type="button"
                onClick={() => setInspectObject(null)}
                aria-label="Close inspection"
              >
                x
              </button>
              {inspectObject === "blueprint" ? (
                <div className="box-blueprint inspect-copy" role="img" aria-label="Box blueprint">
                  <BlueprintClue large />
                </div>
              ) : inspectedStickyNote ? (
                <div
                  className={`sticky-note sticky-note-${inspectedStickyNote.tone} inspect-copy`}
                  role="img"
                  aria-label="Sticky note"
                >
                  <StickyNoteClue note={inspectedStickyNote} large />
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {keyboardOpen ? (
          <div className="virtual-keyboard" aria-label="Desktop keyboard view">
            <div className="keyboard-camera">
              <div className="keyboard-target">
                <span>{activeInput}</span>
                <strong>{getActiveDisplayValue()}</strong>
              </div>
              <div className="keyboard-deck">
                {keyboardRows.map((row, rowIndex) => (
                  <div className="virtual-key-row" key={rowIndex}>
                    {row.map((key, keyIndex) => (
                      <button
                        className={`virtual-key key-${key} ${
                          (key === "shift" || key === "caps") && shiftOn
                            ? "active"
                            : ""
                        }`}
                        key={`${rowIndex}-${keyIndex}-${key}`}
                        type="button"
                        onClick={() => pressVirtualKey(key)}
                      >
                        {keyLabel(key)}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <button
              className="keyboard-close"
              type="button"
              onClick={() => setKeyboardOpen(false)}
            >
              close
            </button>
          </div>
        ) : null}
      </section>
    </main>
  );
}
