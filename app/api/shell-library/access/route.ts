import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REPO = "ImHeroesKiller/arywibowo-portfolio";
const BRANCH = "main";
const CONFIG_PATH = "data/shell-library-access.json";
const COOKIE_NAME = "shell_library_session";
const SESSION_AGE_SECONDS = 60 * 60 * 24 * 365;

type AccessConfig = {
  version: 1;
  algorithm: "scrypt";
  salt: string;
  hash: string;
  createdAt: string;
};

function token() {
  return process.env.SHELL_LIBRARY_GITHUB_TOKEN?.trim() || "";
}

function githubHeaders() {
  const value = token();
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${value}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

function configUrl() {
  return `https://api.github.com/repos/${REPO}/contents/${CONFIG_PATH}?ref=${BRANCH}`;
}

async function readConfig(): Promise<AccessConfig | null> {
  if (!token()) {
    throw new Error("SHELL_LIBRARY_GITHUB_TOKEN belum dikonfigurasi di server.");
  }

  const response = await fetch(configUrl(), {
    headers: githubHeaders(),
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`GitHub config read failed (${response.status}).`);
  }

  const payload = (await response.json()) as { content?: string };
  if (!payload.content) throw new Error("Konfigurasi akses tidak valid.");

  return JSON.parse(
    Buffer.from(payload.content.replace(/\n/g, ""), "base64").toString("utf8")
  ) as AccessConfig;
}

function hashPin(pin: string, salt: string) {
  return scryptSync(pin, salt, 64).toString("hex");
}

function sessionSecret() {
  const value = token();
  if (!value) return "";
  return createHmac("sha256", value)
    .update("arywibowo-shell-library-session-v1")
    .digest("hex");
}

function createSessionValue() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_AGE_SECONDS;
  const payload = `authorized.${expires}`;
  const signature = createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

function validSession(value?: string) {
  if (!value || !sessionSecret()) return false;

  const parts = value.split(".");
  if (parts.length !== 3 || parts[0] !== "authorized") return false;

  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${parts[0]}.${parts[1]}`;
  const expected = createHmac("sha256", sessionSecret())
    .update(payload)
    .digest();

  let actual: Buffer;
  try {
    actual = Buffer.from(parts[2], "hex");
  } catch {
    return false;
  }

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function saveConfig(config: AccessConfig) {
  const body = {
    message: "chore: initialize shell library access hash",
    content: Buffer.from(JSON.stringify(config, null, 2) + "\n").toString("base64"),
    branch: BRANCH,
  };

  const response = await fetch(
    `https://api.github.com/repos/${REPO}/contents/${CONFIG_PATH}`,
    {
      method: "PUT",
      headers: githubHeaders(),
      body: JSON.stringify(body),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `GitHub config write failed (${response.status}): ${detail.slice(0, 160)}`
    );
  }
}

function withSession(response: NextResponse) {
  response.cookies.set(COOKIE_NAME, createSessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_AGE_SECONDS,
  });
  return response;
}

export async function GET(request: NextRequest) {
  try {
    const config = await readConfig();
    return NextResponse.json({
      configured: Boolean(config),
      authenticated: validSession(request.cookies.get(COOKIE_NAME)?.value),
    });
  } catch (error) {
    return NextResponse.json(
      {
        configured: true,
        authenticated: false,
        error: error instanceof Error ? error.message : "Access service unavailable.",
      },
      { status: 503 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      action?: "setup" | "verify";
      pin?: string;
    };

    const pin = String(body.pin || "");
    if (!/^\d{4}$/.test(pin)) {
      return NextResponse.json(
        {
          configured: true,
          authenticated: false,
          message: "PIN harus tepat 4 digit.",
        },
        { status: 400 }
      );
    }

    const current = await readConfig();

    if (body.action === "setup") {
      if (current) {
        return NextResponse.json(
          {
            configured: true,
            authenticated: false,
            message: "Kode akses sudah pernah dibuat.",
          },
          { status: 409 }
        );
      }

      const salt = randomBytes(24).toString("hex");
      const config: AccessConfig = {
        version: 1,
        algorithm: "scrypt",
        salt,
        hash: hashPin(pin, salt),
        createdAt: new Date().toISOString(),
      };

      await saveConfig(config);
      return withSession(
        NextResponse.json({ configured: true, authenticated: true })
      );
    }

    if (body.action === "verify") {
      if (!current) {
        return NextResponse.json(
          {
            configured: false,
            authenticated: false,
            message: "Kode akses belum dibuat.",
          },
          { status: 409 }
        );
      }

      const candidate = Buffer.from(hashPin(pin, current.salt), "hex");
      const expected = Buffer.from(current.hash, "hex");
      const ok =
        candidate.length === expected.length &&
        timingSafeEqual(candidate, expected);

      if (!ok) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        return NextResponse.json(
          {
            configured: true,
            authenticated: false,
            message: "PIN tidak sesuai.",
          },
          { status: 401 }
        );
      }

      return withSession(
        NextResponse.json({ configured: true, authenticated: true })
      );
    }

    return NextResponse.json(
      {
        configured: Boolean(current),
        authenticated: false,
        message: "Action tidak valid.",
      },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        configured: true,
        authenticated: false,
        message: error instanceof Error ? error.message : "Access service unavailable.",
      },
      { status: 503 }
    );
  }
}
