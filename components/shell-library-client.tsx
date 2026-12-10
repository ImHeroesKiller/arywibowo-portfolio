"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clipboard,
  KeyRound,
  LockKeyhole,
  Search,
  ShieldCheck,
  TerminalSquare,
} from "lucide-react";

import type { Locale } from "@/i18n/routing";

type AccessStatus = {
  configured: boolean;
  authenticated: boolean;
  error?: string;
};

type Props = {
  locale: Locale;
};

const copy = {
  id: {
    title: "Windows Shell Library",
    subtitle:
      "Kumpulan PowerShell dan Windows shell utilities yang dapat dikustomisasi lalu disalin sekali klik.",
    search: "Cari shell...",
    setupTitle: "Buat kode akses",
    setupBody:
      "Halaman ini belum memiliki kode akses. Buat PIN 4 digit untuk mengunci library.",
    loginTitle: "Masukkan kode akses",
    loginBody: "Masukkan PIN 4 digit untuk membuka Windows Shell Library.",
    pin: "PIN 4 digit",
    confirmPin: "Ulangi PIN",
    savePin: "Simpan & buka library",
    unlock: "Buka library",
    admin: "Administrator",
    windows: "Windows 11",
    category: "SSH / Remote Access",
    copyScript: "Salin Script",
    copied: "Tersalin",
    generator: "Konfigurasi",
    host: "Ubuntu Host",
    user: "Ubuntu User",
    port: "Remote Port",
    note:
      "PIN hanya berupa gate 4 digit. Untuk akses sensitif bernilai tinggi, gunakan autentikasi yang lebih kuat.",
    firstScript: "Windows → Ubuntu Persistent Reverse SSH",
    firstScriptDesc:
      "Mengaktifkan OpenSSH Server Windows dan membuat reverse SSH tunnel persisten menuju Ubuntu. Tunnel berjalan di background melalui Task Scheduler dan otomatis reconnect.",
    ubuntuAdminKeyTitle: "Buat key Ubuntu untuk Windows",
    ubuntuAdminKeyDesc: "Buat key SSH khusus di Ubuntu. Salin public key yang ditampilkan ke skrip Windows administrator.",
    windowsAdminTitle: "Akses administrator Ubuntu → Windows",
    windowsAdminDesc: "Membuat akun lokal ubuntu-admin, memberinya hak Administrator, dan memasang public key Ubuntu. Jalankan di PowerShell sebagai Administrator; tidak membuka port firewall.",
    ubuntuCoordinatorTitle: "Ubuntu Windows Coordinator",
    ubuntuCoordinatorDesc: "Dari Ubuntu, cek kondisi Windows, buka sesi SSH, dan transfer file melalui tunnel port 2222.",
    windowsBackupTitle: "Backup Documents Windows → Ubuntu",
    windowsBackupDesc: "Mengompres folder Documents lalu mengirim arsip ke Ubuntu dengan key SSH yang dibuat skrip tunnel.",
    errorGeneric: "Terjadi kesalahan. Silakan coba lagi.",
    pinMismatch: "PIN tidak sama.",
  },
  en: {
    title: "Windows Shell Library",
    subtitle:
      "A collection of customizable PowerShell and Windows shell utilities with one-click copy.",
    search: "Search shells...",
    setupTitle: "Create access code",
    setupBody:
      "This page does not have an access code yet. Create a 4-digit PIN to lock the library.",
    loginTitle: "Enter access code",
    loginBody: "Enter the 4-digit PIN to open the Windows Shell Library.",
    pin: "4-digit PIN",
    confirmPin: "Confirm PIN",
    savePin: "Save & open library",
    unlock: "Open library",
    admin: "Administrator",
    windows: "Windows 11",
    category: "SSH / Remote Access",
    copyScript: "Copy Script",
    copied: "Copied",
    generator: "Configuration",
    host: "Ubuntu Host",
    user: "Ubuntu User",
    port: "Remote Port",
    note:
      "A 4-digit PIN is only a lightweight access gate. Use stronger authentication for high-value sensitive access.",
    firstScript: "Windows → Ubuntu Persistent Reverse SSH",
    firstScriptDesc:
      "Enables Windows OpenSSH Server and creates a persistent reverse SSH tunnel to Ubuntu. The tunnel runs in the background via Task Scheduler and reconnects automatically.",
    ubuntuAdminKeyTitle: "Generate Ubuntu key for Windows",
    ubuntuAdminKeyDesc: "Create a dedicated SSH key on Ubuntu. Copy the displayed public key into the Windows administrator script.",
    windowsAdminTitle: "Ubuntu → Windows administrator access",
    windowsAdminDesc: "Creates a local ubuntu-admin account, grants it Administrator rights, and installs Ubuntu's public key. Run in elevated PowerShell; it does not open a firewall port.",
    ubuntuCoordinatorTitle: "Ubuntu Windows Coordinator",
    ubuntuCoordinatorDesc: "From Ubuntu, check Windows, open an SSH session, and transfer files through tunnel port 2222.",
    windowsBackupTitle: "Windows Documents → Ubuntu backup",
    windowsBackupDesc: "Archives the Documents folder and sends it to Ubuntu using the SSH key created by the tunnel setup.",
    errorGeneric: "Something went wrong. Please try again.",
    pinMismatch: "PINs do not match.",
  },
  zh: {
    title: "Windows Shell Library",
    subtitle: "可自定义并一键复制的 PowerShell 与 Windows Shell 工具集合。",
    search: "搜索脚本...",
    setupTitle: "创建访问码",
    setupBody: "此页面尚未设置访问码。请创建 4 位 PIN 以锁定脚本库。",
    loginTitle: "输入访问码",
    loginBody: "请输入 4 位 PIN 以打开 Windows Shell Library。",
    pin: "4 位 PIN",
    confirmPin: "确认 PIN",
    savePin: "保存并打开",
    unlock: "打开脚本库",
    admin: "管理员",
    windows: "Windows 11",
    category: "SSH / Remote Access",
    copyScript: "复制脚本",
    copied: "已复制",
    generator: "配置",
    host: "Ubuntu Host",
    user: "Ubuntu User",
    port: "Remote Port",
    note: "4 位 PIN 仅适合作为轻量访问门槛。高敏感访问应使用更强的身份验证。",
    firstScript: "Windows → Ubuntu Persistent Reverse SSH",
    firstScriptDesc:
      "启用 Windows OpenSSH Server，并建立到 Ubuntu 的持久反向 SSH 隧道。隧道通过 Task Scheduler 在后台运行并自动重连。",
    ubuntuAdminKeyTitle: "为 Windows 创建 Ubuntu 密钥",
    ubuntuAdminKeyDesc: "在 Ubuntu 创建专用 SSH 密钥，并将显示的公钥粘贴到 Windows 管理员脚本中。",
    windowsAdminTitle: "Ubuntu → Windows 管理员访问",
    windowsAdminDesc: "创建本地 ubuntu-admin 账户、授予管理员权限并安装 Ubuntu 公钥。请在管理员 PowerShell 中运行；不会开放防火墙端口。",
    ubuntuCoordinatorTitle: "Ubuntu Windows 协调脚本",
    ubuntuCoordinatorDesc: "从 Ubuntu 检查 Windows、打开 SSH 会话，并通过 2222 隧道传输文件。",
    windowsBackupTitle: "Windows Documents → Ubuntu 备份",
    windowsBackupDesc: "压缩 Documents 文件夹，并使用隧道脚本生成的 SSH 密钥发送到 Ubuntu。",
    errorGeneric: "发生错误，请重试。",
    pinMismatch: "PIN 不一致。",
  },
} as const;

function buildReverseSshScript(host: string, user: string, port: string) {
  const safeHost = host.trim() || "140.213.13.250";
  const safeUser = user.trim() || "mrbowo";
  const safePort = /^\d{1,5}$/.test(port.trim()) ? port.trim() : "2222";

  return `$UbuntuHost="${safeHost}"; $UbuntuUser="${safeUser}"; $RemotePort=${safePort}; $BaseDir="C:\\ProgramData\\UbuntuReverseSSH"; $KeyFile="$BaseDir\\id_ed25519"; $TunnelScript="$BaseDir\\reverse-tunnel.ps1"; $TaskName="Ubuntu Persistent Reverse SSH";

Write-Host "=== Setup Reverse SSH Windows -> Ubuntu ===" -ForegroundColor Cyan;

New-Item -ItemType Directory -Force -Path $BaseDir | Out-Null;

# Install OpenSSH Client & Server
Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0 | Out-Null;
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0 | Out-Null;

# Enable Windows SSH Server
Set-Service sshd -StartupType Automatic;
Start-Service sshd;

# Generate dedicated key
if (-not (Test-Path $KeyFile)) {
    ssh-keygen.exe -q -t ed25519 -f $KeyFile -N '""'
}

Write-Host "";
Write-Host "Password Ubuntu mungkin diminta SATU KALI untuk memasang SSH key." -ForegroundColor Yellow;

$PubKey=(Get-Content "$KeyFile.pub" -Raw).Trim();

ssh -o StrictHostKeyChecking=accept-new "\${UbuntuUser}@\${UbuntuHost}" \`
"mkdir -p ~/.ssh && chmod 700 ~/.ssh && grep -qxF '$PubKey' ~/.ssh/authorized_keys 2>/dev/null || echo '$PubKey' >> ~/.ssh/authorized_keys; chmod 600 ~/.ssh/authorized_keys";

if (!$?) {
    Write-Host "Gagal memasang SSH key ke Ubuntu. Setup dihentikan." -ForegroundColor Red;
    exit 1
}

# Persistent auto-reconnect tunnel script
@"
while ($true) {
    & \`"$env:WINDIR\\System32\\OpenSSH\\ssh.exe\`" \`
        -i \`"$KeyFile\`" \`
        -N \`
        -T \`
        -R \${RemotePort}:127.0.0.1:22 \`
        -o ExitOnForwardFailure=yes \`
        -o ServerAliveInterval=30 \`
        -o ServerAliveCountMax=3 \`
        -o TCPKeepAlive=yes \`
        -o BatchMode=yes \`
        -o StrictHostKeyChecking=accept-new \`
        \${UbuntuUser}@\${UbuntuHost}

    Start-Sleep -Seconds 5
}
"@ | Set-Content -Path $TunnelScript -Encoding UTF8;

# Remove old task
Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue;

# Background task
$Action=New-ScheduledTaskAction \`
    -Execute "powershell.exe" \`
    -Argument "-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File \`"\${TunnelScript}\`"";

$Trigger=New-ScheduledTaskTrigger -AtStartup;

$Principal=New-ScheduledTaskPrincipal \`
    -UserId "SYSTEM" \`
    -LogonType ServiceAccount \`
    -RunLevel Highest;

$Settings=New-ScheduledTaskSettingsSet \`
    -AllowStartIfOnBatteries \`
    -DontStopIfGoingOnBatteries \`
    -StartWhenAvailable \`
    -ExecutionTimeLimit ([TimeSpan]::Zero) \`
    -RestartCount 999 \`
    -RestartInterval (New-TimeSpan -Minutes 1);

Register-ScheduledTask \`
    -TaskName $TaskName \`
    -Action $Action \`
    -Trigger $Trigger \`
    -Principal $Principal \`
    -Settings $Settings | Out-Null;

Start-ScheduledTask -TaskName $TaskName;
Start-Sleep -Seconds 5;

Write-Host "";
Write-Host "============================================" -ForegroundColor Green;
Write-Host "SETUP SELESAI" -ForegroundColor Green;
Write-Host "============================================" -ForegroundColor Green;
Write-Host "Windows username:";
whoami;
Write-Host "";
Write-Host "Tunnel background task:";
Get-ScheduledTask -TaskName $TaskName | Select-Object TaskName,State;
Write-Host "";
Write-Host "Dari Ubuntu akses Windows dengan:";
Write-Host "ssh -p $RemotePort WINDOWS_USERNAME@127.0.0.1" -ForegroundColor Cyan;`;
}


const ubuntuAdminKeyScript = String.raw\`#!/usr/bin/env bash
set -euo pipefail

KEY_FILE="$HOME/.ssh/windows_admin_ed25519"
mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"

if [ ! -f "$KEY_FILE" ]; then
  ssh-keygen -t ed25519 -f "$KEY_FILE" -C "ubuntu-to-windows-admin"
fi

chmod 600 "$KEY_FILE"
echo "Salin public key ini ke skrip Windows Administrator Access:"
cat "$KEY_FILE.pub"
\`;

const windowsAdminAccessScript = String.raw\`# Jalankan di PowerShell dengan Run as administrator.
# Membuat akun lokal administrator khusus untuk akses dari Ubuntu.
$ErrorActionPreference = "Stop"
$UserName = "ubuntu-admin"
$PublicKey = Read-Host "Tempel public key ssh-ed25519 dari Ubuntu"

if ($PublicKey -notmatch '^ssh-ed25519\\s+\\S+') {
    throw "Public key tidak valid. Gunakan isi file windows_admin_ed25519.pub dari Ubuntu."
}

$ExistingUser = Get-LocalUser -Name $UserName -ErrorAction SilentlyContinue
if (-not $ExistingUser) {
    $Password = Read-Host "Buat password kuat untuk akun lokal ubuntu-admin" -AsSecureString
    New-LocalUser -Name $UserName -Password $Password -Description "Dedicated Ubuntu SSH administrator" | Out-Null
}

$AdminGroup = (Get-LocalGroup -SID "S-1-5-32-544").Name
$IsAdmin = Get-LocalGroupMember -Group $AdminGroup | Where-Object { $_.Name -match "\\\\ubuntu-admin$" }
if (-not $IsAdmin) {
    Add-LocalGroupMember -Group $AdminGroup -Member $UserName
}

$SshDir = Join-Path $env:ProgramData "ssh"
$AuthorizedKeys = Join-Path $SshDir "administrators_authorized_keys"
New-Item -ItemType Directory -Force -Path $SshDir | Out-Null

if (-not (Test-Path $AuthorizedKeys) -or -not (Select-String -Path $AuthorizedKeys -SimpleMatch $PublicKey -Quiet)) {
    Add-Content -Path $AuthorizedKeys -Value $PublicKey -Encoding ascii
}

& icacls.exe $AuthorizedKeys /inheritance:r /grant "*S-1-5-32-544:F" "*S-1-5-18:F" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Gagal mengatur izin administrators_authorized_keys." }

$SshdConfig = Join-Path $SshDir "sshd_config"
$HasAdminKeyDirective = Select-String -Path $SshdConfig -Pattern '^\\s*AuthorizedKeysFile\\s+__PROGRAMDATA__/ssh/administrators_authorized_keys\\s*
  const t = copy[locale] ?? copy.id;
  const [status, setStatus] = useState<AccessStatus | null>(null);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [host, setHost] = useState("140.213.13.250");
  const [user, setUser] = useState("mrbowo");
  const [port, setPort] = useState("2222");
  const [copied, setCopied] = useState("");

  const script = useMemo(
    () => buildReverseSshScript(host, user, port),
    [host, user, port]
  );

  useEffect(() => {
    fetch("/api/shell-library/access", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as AccessStatus;
        setStatus(data);
      })
      .catch(() =>
        setStatus({
          configured: true,
          authenticated: false,
          error: t.errorGeneric,
        })
      );
  }, [t.errorGeneric]);

  async function submit(action: "setup" | "verify") {
    setError("");

    if (!/^\d{4}$/.test(pin)) {
      setError(t.pin);
      return;
    }

    if (action === "setup" && pin !== confirmPin) {
      setError(t.pinMismatch);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/shell-library/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, pin }),
      });
      const data = (await response.json()) as AccessStatus & {
        message?: string;
      };

      if (!response.ok) {
        setError(data.message || data.error || t.errorGeneric);
        return;
      }

      setStatus({ configured: true, authenticated: true });
      setPin("");
      setConfirmPin("");
    } catch {
      setError(t.errorGeneric);
    } finally {
      setBusy(false);
    }
  }

  async function copyScript(text: string, id: string) {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    window.setTimeout(() => setCopied(""), 1800);
  }

  if (!status) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4 py-16">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </section>
    );
  }

  if (!status.authenticated) {
    const isSetup = !status.configured;

    return (
      <section className="mx-auto flex min-h-[72vh] max-w-6xl items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-7 shadow-[0_24px_80px_rgba(30,64,175,0.10)] sm:p-9">
          <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-primary">
            {isSetup ? <KeyRound className="size-6" /> : <LockKeyhole className="size-6" />}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            {isSetup ? t.setupTitle : t.loginTitle}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isSetup ? t.setupBody : t.loginBody}
          </p>

          <div className="mt-7 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                {t.pin}
              </span>
              <input
                inputMode="numeric"
                autoComplete={isSetup ? "new-password" : "current-password"}
                maxLength={4}
                value={pin}
                onChange={(event) =>
                  setPin(event.target.value.replace(/\D/g, "").slice(0, 4))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.55em] outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-100"
                type="password"
              />
            </label>

            {isSetup && (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  {t.confirmPin}
                </span>
                <input
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(event) =>
                    setConfirmPin(
                      event.target.value.replace(/\D/g, "").slice(0, 4)
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.55em] outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-100"
                  type="password"
                />
              </label>
            )}

            {(error || status.error) && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                {error || status.error}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => submit(isSetup ? "setup" : "verify")}
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "..." : isSetup ? t.savePin : t.unlock}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const extraScripts = [
    { id: "ubuntu-admin-key", title: t.ubuntuAdminKeyTitle, description: t.ubuntuAdminKeyDesc, language: "Bash", script: ubuntuAdminKeyScript },
    { id: "windows-admin", title: t.windowsAdminTitle, description: t.windowsAdminDesc, language: "PowerShell", script: windowsAdminAccessScript },
    { id: "ubuntu-coordinator", title: t.ubuntuCoordinatorTitle, description: t.ubuntuCoordinatorDesc, language: "Bash", script: ubuntuCoordinatorScript },
    { id: "windows-backup", title: t.windowsBackupTitle, description: t.windowsBackupDesc, language: "PowerShell", script: windowsBackupScript },
  ];
  const matchingExtraScripts = extraScripts.filter((item) =>
    !query.trim() ||
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.description.toLowerCase().includes(query.toLowerCase())
  );
  const visible =
    !query.trim() ||
    t.firstScript.toLowerCase().includes(query.toLowerCase()) ||
    t.firstScriptDesc.toLowerCase().includes(query.toLowerCase());

  return (
    <section className="mx-auto min-h-[78vh] max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[#07101f] shadow-[0_30px_90px_rgba(15,23,42,0.18)]">
        <div className="border-b border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(37,95,244,0.28),transparent_34%)] px-6 py-8 sm:px-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-blue-300">
                <TerminalSquare className="size-6" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                {t.subtitle}
              </p>
            </div>
            <label className="relative block w-full max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.search}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400/60 focus:ring-4 focus:ring-blue-500/10"
              />
            </label>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {visible && (
            <article className="rounded-2xl border border-white/10 bg-white/[0.035]">
              <div className="border-b border-white/10 p-5 sm:p-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
                    PowerShell
                  </span>
                  <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                    {t.admin}
                  </span>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {t.windows}
                  </span>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                    {t.category}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">
                  {t.firstScript}
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">
                  {t.firstScriptDesc}
                </p>
              </div>

              <div className="grid gap-6 p-5 lg:grid-cols-[280px_minmax(0,1fr)] sm:p-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-slate-400">
                    {t.generator}
                  </h3>
                  <div className="mt-4 space-y-4">
                    {[
                      [t.host, host, setHost],
                      [t.user, user, setUser],
                      [t.port, port, setPort],
                    ].map(([label, value, setter]) => (
                      <label key={label as string} className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-400">
                          {label as string}
                        </span>
                        <input
                          value={value as string}
                          onChange={(event) =>
                            (setter as (value: string) => void)(event.target.value)
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#0b1527] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-blue-400/60"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.06] p-3 text-xs leading-5 text-amber-100/80">
                    <ShieldCheck className="mb-2 size-4 text-amber-300" />
                    {t.note}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="mb-3 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => copyScript(script, "reverse-ssh")}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      {copied === "reverse-ssh" ? (
                        <Check className="size-4 text-emerald-300" />
                      ) : (
                        <Clipboard className="size-4" />
                      )}
                      {copied === "reverse-ssh" ? t.copied : t.copyScript}
                    </button>
                  </div>
                  <pre className="max-h-[660px] overflow-auto rounded-2xl border border-white/10 bg-[#030712] p-4 text-[12px] leading-6 text-slate-300 shadow-inner sm:p-5 sm:text-[13px]">
                    <code>{script}</code>
                  </pre>
                </div>
              </div>
            </article>
          )}
          {matchingExtraScripts.map((item) => (
            <article key={item.id} className="mt-5 rounded-2xl border border-white/10 bg-white/[0.035]">
              <div className="border-b border-white/10 p-5 sm:p-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">{item.language}</span>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">{t.category}</span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">{item.title}</h2>
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">{item.description}</p>
              </div>
              <div className="p-5 sm:p-6">
                <div className="mb-3 flex justify-end">
                  <button type="button" onClick={() => copyScript(item.script, item.id)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10">
                    {copied === item.id ? <Check className="size-4 text-emerald-300" /> : <Clipboard className="size-4" />}
                    {copied === item.id ? t.copied : t.copyScript}
                  </button>
                </div>
                <pre className="max-h-[660px] overflow-auto rounded-2xl border border-white/10 bg-[#030712] p-4 text-[12px] leading-6 text-slate-300 shadow-inner sm:p-5 sm:text-[13px]"><code>{item.script}</code></pre>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
 -Quiet
if (-not $HasAdminKeyDirective) {
    Add-Content -Path $SshdConfig -Value ""
    Add-Content -Path $SshdConfig -Value "Match Group administrators"
    Add-Content -Path $SshdConfig -Value "    AuthorizedKeysFile __PROGRAMDATA__/ssh/administrators_authorized_keys"
}

$Sshd = Join-Path $env:WINDIR "System32\OpenSSH\sshd.exe"
& $Sshd -t
if ($LASTEXITCODE -ne 0) { throw "Validasi sshd_config gagal. Layanan tidak direstart." }

Restart-Service sshd
Write-Host "Akses administrator siap. Firewall inbound tidak diubah." -ForegroundColor Green
Write-Host "Dari Ubuntu: ssh -i ~/.ssh/windows_admin_ed25519 -p 2222 $UserName@127.0.0.1" -ForegroundColor Cyan
\`;

const ubuntuCoordinatorScript = String.raw\`#!/usr/bin/env bash
set -euo pipefail

WINDOWS_USER="ubuntu-admin"
WINDOWS_PORT="2222"
WINDOWS_HOST="127.0.0.1"
KEY_FILE="$HOME/.ssh/windows_admin_ed25519"

win() {
  ssh -i "$KEY_FILE" -p "$WINDOWS_PORT" -o ConnectTimeout=5 "$WINDOWS_USER@$WINDOWS_HOST" "$@"
}

ACTION="help"
if [ "$#" -gt 0 ]; then ACTION="$1"; fi

case "$ACTION" in
  connect)
    shift
    win "$@"
    ;;
  status)
    win "powershell.exe -NoProfile -Command Get-ComputerInfo"
    ;;
  put)
    if [ "$#" -ne 3 ]; then echo "Pakai: $0 put FILE_LOKAL PATH_WINDOWS"; exit 2; fi
    scp -i "$KEY_FILE" -P "$WINDOWS_PORT" -r "$2" "$WINDOWS_USER@$WINDOWS_HOST:$3"
    ;;
  get)
    if [ "$#" -ne 3 ]; then echo "Pakai: $0 get PATH_WINDOWS FILE_LOKAL"; exit 2; fi
    scp -i "$KEY_FILE" -P "$WINDOWS_PORT" -r "$WINDOWS_USER@$WINDOWS_HOST:$2" "$3"
    ;;
  *)
    echo "Perintah: connect [COMMAND], status, put FILE_LOKAL PATH_WINDOWS, get PATH_WINDOWS FILE_LOKAL"
    exit 2
    ;;
esac
\`;

const windowsBackupScript = String.raw\`# Sesuaikan UbuntuHost dan SourceDir sebelum dijalankan.
$ErrorActionPreference = "Stop"
$UbuntuHost = "140.213.13.250"
$UbuntuUser = "mrbowo"
$KeyFile = "C:\ProgramData\UbuntuReverseSSH\id_ed25519"
$SourceDir = Join-Path $env:USERPROFILE "Documents"
$BackupDir = Join-Path $env:ProgramData "UbuntuReverseSSH\backups"
$Archive = Join-Path $BackupDir ("documents-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".zip")
$Ssh = Join-Path $env:WINDIR "System32\OpenSSH\ssh.exe"
$Scp = Join-Path $env:WINDIR "System32\OpenSSH\scp.exe"

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
Compress-Archive -Path $SourceDir -DestinationPath $Archive -CompressionLevel Optimal

& $Ssh -i $KeyFile -o BatchMode=yes -o StrictHostKeyChecking=accept-new "$UbuntuUser@$UbuntuHost" "mkdir -p ~/backups/windows"
if ($LASTEXITCODE -ne 0) { throw "Gagal menyiapkan folder backup di Ubuntu." }

$RemotePath = $UbuntuUser + "@" + $UbuntuHost + ":backups/windows/"
& $Scp -i $KeyFile -o BatchMode=yes -o StrictHostKeyChecking=accept-new $Archive $RemotePath
if ($LASTEXITCODE -ne 0) { throw "Pengiriman backup gagal. Arsip lokal tetap disimpan di $Archive" }

Remove-Item $Archive -Force
Write-Host "Backup berhasil dikirim ke Ubuntu." -ForegroundColor Green
\`;

export function ShellLibraryClient({ locale }: Props) {
  const t = copy[locale] ?? copy.id;
  const [status, setStatus] = useState<AccessStatus | null>(null);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [host, setHost] = useState("140.213.13.250");
  const [user, setUser] = useState("mrbowo");
  const [port, setPort] = useState("2222");
  const [copied, setCopied] = useState(false);

  const script = useMemo(
    () => buildReverseSshScript(host, user, port),
    [host, user, port]
  );

  useEffect(() => {
    fetch("/api/shell-library/access", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as AccessStatus;
        setStatus(data);
      })
      .catch(() =>
        setStatus({
          configured: true,
          authenticated: false,
          error: t.errorGeneric,
        })
      );
  }, [t.errorGeneric]);

  async function submit(action: "setup" | "verify") {
    setError("");

    if (!/^\d{4}$/.test(pin)) {
      setError(t.pin);
      return;
    }

    if (action === "setup" && pin !== confirmPin) {
      setError(t.pinMismatch);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/shell-library/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, pin }),
      });
      const data = (await response.json()) as AccessStatus & {
        message?: string;
      };

      if (!response.ok) {
        setError(data.message || data.error || t.errorGeneric);
        return;
      }

      setStatus({ configured: true, authenticated: true });
      setPin("");
      setConfirmPin("");
    } catch {
      setError(t.errorGeneric);
    } finally {
      setBusy(false);
    }
  }

  async function copyScript() {
    await navigator.clipboard.writeText(script);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  if (!status) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4 py-16">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </section>
    );
  }

  if (!status.authenticated) {
    const isSetup = !status.configured;

    return (
      <section className="mx-auto flex min-h-[72vh] max-w-6xl items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/95 p-7 shadow-[0_24px_80px_rgba(30,64,175,0.10)] sm:p-9">
          <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-primary">
            {isSetup ? <KeyRound className="size-6" /> : <LockKeyhole className="size-6" />}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            {isSetup ? t.setupTitle : t.loginTitle}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isSetup ? t.setupBody : t.loginBody}
          </p>

          <div className="mt-7 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                {t.pin}
              </span>
              <input
                inputMode="numeric"
                autoComplete={isSetup ? "new-password" : "current-password"}
                maxLength={4}
                value={pin}
                onChange={(event) =>
                  setPin(event.target.value.replace(/\D/g, "").slice(0, 4))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.55em] outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-100"
                type="password"
              />
            </label>

            {isSetup && (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  {t.confirmPin}
                </span>
                <input
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(event) =>
                    setConfirmPin(
                      event.target.value.replace(/\D/g, "").slice(0, 4)
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.55em] outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-100"
                  type="password"
                />
              </label>
            )}

            {(error || status.error) && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                {error || status.error}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => submit(isSetup ? "setup" : "verify")}
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "..." : isSetup ? t.savePin : t.unlock}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const visible =
    !query.trim() ||
    t.firstScript.toLowerCase().includes(query.toLowerCase()) ||
    t.firstScriptDesc.toLowerCase().includes(query.toLowerCase());

  return (
    <section className="mx-auto min-h-[78vh] max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[#07101f] shadow-[0_30px_90px_rgba(15,23,42,0.18)]">
        <div className="border-b border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(37,95,244,0.28),transparent_34%)] px-6 py-8 sm:px-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-blue-300">
                <TerminalSquare className="size-6" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                {t.subtitle}
              </p>
            </div>
            <label className="relative block w-full max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.search}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400/60 focus:ring-4 focus:ring-blue-500/10"
              />
            </label>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {visible && (
            <article className="rounded-2xl border border-white/10 bg-white/[0.035]">
              <div className="border-b border-white/10 p-5 sm:p-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
                    PowerShell
                  </span>
                  <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                    {t.admin}
                  </span>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {t.windows}
                  </span>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                    {t.category}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">
                  {t.firstScript}
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">
                  {t.firstScriptDesc}
                </p>
              </div>

              <div className="grid gap-6 p-5 lg:grid-cols-[280px_minmax(0,1fr)] sm:p-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-slate-400">
                    {t.generator}
                  </h3>
                  <div className="mt-4 space-y-4">
                    {[
                      [t.host, host, setHost],
                      [t.user, user, setUser],
                      [t.port, port, setPort],
                    ].map(([label, value, setter]) => (
                      <label key={label as string} className="block">
                        <span className="mb-1.5 block text-xs font-semibold text-slate-400">
                          {label as string}
                        </span>
                        <input
                          value={value as string}
                          onChange={(event) =>
                            (setter as (value: string) => void)(event.target.value)
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#0b1527] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-blue-400/60"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.06] p-3 text-xs leading-5 text-amber-100/80">
                    <ShieldCheck className="mb-2 size-4 text-amber-300" />
                    {t.note}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="mb-3 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={copyScript}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      {copied ? (
                        <Check className="size-4 text-emerald-300" />
                      ) : (
                        <Clipboard className="size-4" />
                      )}
                      {copied ? t.copied : t.copyScript}
                    </button>
                  </div>
                  <pre className="max-h-[660px] overflow-auto rounded-2xl border border-white/10 bg-[#030712] p-4 text-[12px] leading-6 text-slate-300 shadow-inner sm:p-5 sm:text-[13px]">
                    <code>{script}</code>
                  </pre>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
