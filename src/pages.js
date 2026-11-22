import { CONFIG } from "./config.js";

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0ac18e"/><path d="M22 18l26 14-26 14z" fill="#04140e"/></svg>`
  );

function shell(title, body, { bodyAttrs = "", scripts = "" } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="Watch any video in perfect sync with friends, chat, and tip the host in Bitcoin Cash. Built for BCH BLAZE 2026.">
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="/app.css">
</head>
<body ${bodyAttrs}>
${banner()}
${body}
${scripts}
</body>
</html>`;
}

// Required by BCH BLAZE 2026: presentation, source code and a CashTokens
// address for EMBER2026 community votes, at the top of the home page.
export function banner() {
  const ember = CONFIG.emberAddress
    ? `<span>🗳 EMBER2026 votes: <code id="emberAddr">${esc(CONFIG.emberAddress)}</code> <button class="copy" onclick="navigator.clipboard.writeText(document.getElementById('emberAddr').textContent);this.textContent='copied'">copy</button></span>`
    : `<span>🗳 EMBER2026 vote address: <code>coming soon</code></span>`;
  return `<div class="blaze">
  <b>🔥 BCH BLAZE 2026</b>
  <a href="${esc(CONFIG.presentationUrl)}" target="_blank" rel="noopener">📊 Presentation</a>
  <a href="${esc(CONFIG.githubUrl)}" target="_blank" rel="noopener">💻 Source code (GitHub)</a>
  ${ember}
</div>`;
}

export function landingPage(origin) {
  const body = `
<div class="wrap">
  <div class="nav">
    <a class="logo" href="/"><i>▶</i> BCH Kino</a>
    <a class="btn ghost" href="/deck">How it works</a>
  </div>

  <section class="hero">
    <div>
      <h1>Watch together.<br><em>Tip in Bitcoin Cash.</em></h1>
      <p class="lead">Open a room, send the link, and everyone sees the same frame at the same moment, with live chat. Enjoying the movie night? Tip the host in BCH in one tap. Peer to peer, no sign-up, no middleman holding funds.</p>
      <div class="cta">
        <button class="btn" id="newRoom">▶ Start a watch party</button>
        <form class="joinCode" id="joinCode"><input id="code" placeholder="Room code" maxlength="12" autocomplete="off"><button class="btn ghost">Join</button></form>
      </div>
      <p class="small" style="margin-top:14px">Takes 5 seconds: open a room in two browser tabs (or send it to a friend), press play in one, and watch the other follow. Works with YouTube, Vimeo, VK Video and Twitch links too.</p>
    </div>
    <div class="mock" aria-hidden="true">
      <div class="screen">🎬<div class="bubble">⚡ Emily tipped 0.001 BCH ✓ verified on chain</div></div>
      <div class="row"><span>● 2 watching</span><span>in sync ±0.05 s</span><span>WizardConnect</span></div>
    </div>
  </section>

  <section class="steps">
    <div class="card"><div class="n">01</div><h3>Open a room</h3><p>Pick an open movie, or paste a YouTube, Vimeo, VK Video or Twitch link, or any video file. You are the host.</p></div>
    <div class="card"><div class="n">02</div><h3>Share the link</h3><p>Friends join from any browser. Play, pause and seek stay in sync for everyone, even on slow connections.</p></div>
    <div class="card"><div class="n">03</div><h3>Tip the host in BCH</h3><p>Scan a QR with any BCH wallet, or connect Paytaca or Cashonize with WizardConnect and confirm in one tap.</p></div>
  </section>

  <section class="section grid2">
    <div class="card">
      <h3>Why BCH?</h3>
      <p>Tips of a few cents only make sense when fees are a fraction of a cent and payments land in seconds. Bitcoin Cash does both, so a movie night can pay the person who organised it without card fees, accounts or platforms taking a cut.</p>
    </div>
    <div class="card">
      <h3>Trust nobody, verify on chain</h3>
      <p>The server never touches money. Tips go wallet to wallet, and every viewer's browser checks each tip directly against a Bitcoin Cash node (Fulcrum) before showing “verified”.</p>
    </div>
    <div class="card">
      <h3>Sync that actually holds</h3>
      <p>Server-timestamped state plus clock-offset estimation. Small drift is corrected by nudging playback speed (no jumps), big drift by a seek. If someone buffers, the room waits for them.</p>
    </div>
    <div class="card">
      <h3>Bring your own video</h3>
      <p>YouTube, Vimeo, VK Video and Twitch play through their official players, plus any video file or HLS stream. The same sync engine also runs as a Chrome extension for any website; tipping is coming there next.</p>
    </div>
  </section>

  <div class="foot">
    Built for <a href="${esc(CONFIG.hackathonUrl)}" target="_blank" rel="noopener">BCH BLAZE 2026</a> · Open source (MIT) · Sample films © Blender Foundation, CC BY 3.0.
  </div>
</div>
<div id="toast"></div>
<script>
(function () {
  var A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function code() { var a = new Uint8Array(6); crypto.getRandomValues(a); var s = ""; for (var i = 0; i < 6; i++) s += A[a[i] % A.length]; return s; }
  document.getElementById("newRoom").onclick = function () { location.href = "/r/" + code(); };
  document.getElementById("joinCode").onsubmit = function (e) {
    e.preventDefault();
    var c = document.getElementById("code").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (c.length >= 4) location.href = "/r/" + c;
  };
})();
</script>`;
  return shell("BCH Kino · Watch together, tip in Bitcoin Cash", body);
}

export function roomPage(origin, code) {
  const body = `
<div class="topbar">
  <a class="logo" href="/"><i>▶</i> BCH Kino</a>
  <span class="pill">Room <b id="roomCode">${esc(code)}</b></span>
  <button class="btn ghost" id="invite">🔗 Copy invite link</button>
  <span class="pill" id="conn" data-s="off">👥 <span id="count">0</span></span>
  <span class="pill" id="chainStatus" data-s="off">Connecting to BCH node…</span>
  <span class="spacer"></span>
  <button class="btn ghost" id="walletBtn" data-s="off">Connect wallet</button>
</div>
<div class="room">
  <div class="main">
    <div id="stage">
      <video id="video" controls playsinline preload="auto"></video>
      <div id="yt" hidden></div>
      <button id="blocked">▶ Click to join playback</button>
    </div>
    <div class="under">
      <span class="title" id="videoTitle">No video yet</span>
      <button class="react" data-react="❤️">❤️</button>
      <button class="react" data-react="😂">😂</button>
      <button class="react" data-react="😮">😮</button>
      <button class="react" data-react="🔥">🔥</button>
      <button class="react" data-react="👏">👏</button>
      <button class="btn ghost" id="changeVideo">🎞 Change video</button>
    </div>
    <div id="picker">
      <div class="small">Pick an open movie:</div>
      <div id="samples"></div>
      <form id="urlForm"><input id="urlInput" placeholder="…or paste a YouTube, Vimeo, VK Video or Twitch link, or a video file / .m3u8 link"><button class="btn ghost">Load</button></form>
      <div class="credit">Sample films © Blender Foundation, CC BY 3.0 (Wikimedia Commons and the official Blender YouTube channel).</div>
    </div>
  </div>
  <aside class="side">
    <div id="tipCard" class="off">
      <h3>⚡ Tip the host</h3>
      <div class="sub">Straight to the host's wallet: <span class="addr" id="payoutAddr">not set</span></div>
      <div class="total">Tipped in this room: <b id="tipTotal">0 BCH</b></div>
      <div id="presets"></div>
      <div class="row amount"><input id="customTip" inputmode="decimal" placeholder="Custom amount in BCH"></div>
      <button class="btn" id="tipBtn">Send tip</button>
      <div class="offnote">The host has not chosen a tip address yet.</div>
      <div class="hostOnly">
        <div class="small"><b>You are the host.</b> Where should tips go?</div>
        <form id="payoutForm"><input id="payoutInput" placeholder="bitcoincash:q…" autocomplete="off"><button class="btn ghost">Save</button></form>
        <div class="small" style="margin-top:6px">or <button type="button" class="linkbtn" id="useWallet">use my wallet's address via WizardConnect</button></div>
      </div>
    </div>
    <div class="chat">
      <h4><span>Chat</span><span class="small">messages stay in this room</span></h4>
      <div id="members"></div>
      <div id="chatList"></div>
      <form id="chatForm"><input id="chatInput" placeholder="Say something…" maxlength="500" autocomplete="off"><button class="btn">Send</button></form>
    </div>
  </aside>
</div>

<div class="modal" id="join">
  <div class="sheet">
    <h3>Join watch party <span id="joinCodeLabel">${esc(code)}</span></h3>
    <p class="small">Pick a name so others know who is here. No account needed.</p>
    <form id="joinForm"><input id="nameInput" placeholder="Your name" maxlength="24" autocomplete="off"><button class="btn">Enter room</button></form>
  </div>
</div>

<div class="modal" id="tipModal">
  <div class="sheet">
    <button class="x" data-close="#tipModal">×</button>
    <h3>Tip <span id="tipAmountLabel"></span></h3>
    <div class="small">to the host's address</div>
    <div class="addr" id="tipTo"></div>
    <div class="qr" id="tipQr"></div>
    <a class="btn ghost wide" id="tipUri" href="#">Open in wallet app</a>
    <div class="or">or</div>
    <button class="btn wide" id="payWallet">Pay with WizardConnect</button>
    <div class="status" id="tipStatus" data-s="wait">Waiting for payment…</div>
    <p class="small">Scan with any Bitcoin Cash wallet (Paytaca, Selene, Cashonize…). The payment is detected automatically from the chain.</p>
  </div>
</div>

<div class="modal" id="walletModal">
  <div class="sheet">
    <button class="x" data-close="#walletModal">×</button>
    <h3>Connect with WizardConnect</h3>
    <p class="small">Scan this code with a WizardConnect wallet such as <b>Paytaca</b> or <b>Cashonize</b>. Your keys never leave your wallet; you approve every payment there.</p>
    <div class="qr" id="wcQr"></div>
    <input id="wcUri" readonly>
    <div class="cta" style="margin-top:8px"><a class="btn ghost" id="wcOpen" href="#">Open wallet on this device</a><button class="btn ghost" id="wcCopy">Copy link</button></div>
  </div>
</div>

<div id="toast"></div>`;
  return shell(`BCH Kino · Room ${code}`, body, {
    bodyAttrs: `data-room="${esc(code)}"`,
    scripts: `<script type="module" src="/app.js"></script>`,
  });
}

export function deckPage(origin) {
  const slides = [
    `<div class="tag">BCH BLAZE 2026</div><h1>BCH Kino</h1><p>${esc(origin.replace(/^https?:\/\//, ""))} · GitHub: ${esc(CONFIG.githubUrl.replace(/^https:\/\//, ""))}</p><p>Built by Burak (solo)</p>`,
    `<h2>BCH Kino</h2><p style="font-size:28px">Watch any video in sync with friends, chat, and tip the host in Bitcoin Cash.</p><p>${esc(CONFIG.githubUrl)}</p>`,
    `<h2>The story</h2><p>It started as a private tool for long-distance movie nights, 2,550 km apart. Every “let's watch together” evening ended in “wait, pause, I'm 10 seconds behind”, so I built my own sync engine and a tiny server.</p><p>It worked so well that the next question was obvious: the person who sets up the movie night should be able to get a coffee out of it. Small, instant, global payments are exactly what Bitcoin Cash is for. During BLAZE I turned it into an open web app with BCH tipping.</p>`,
    `<h2>Benefits</h2><ul><li>Frame-accurate sync for everyone, even on slow connections</li><li>YouTube, Vimeo, VK Video, Twitch, video files and HLS streams</li><li>Live chat and reactions in the room</li><li>One-tap BCH tips: QR for any wallet, or WizardConnect</li><li>Every tip verified on chain by every viewer</li><li>No accounts, no custody, no platform cut</li><li>Free and open source</li></ul>`,
    `<h2>BCH usage</h2><ul><li>Host picks a payout address (or connects Paytaca / Cashonize via WizardConnect)</li><li>Viewers tip with a BIP21 QR or a WizardConnect sign request: the app builds the transaction from the wallet's UTXOs, the wallet signs and broadcasts</li><li>Browsers watch the host address over Fulcrum and announce payments instantly</li><li>Each viewer re-checks every tip against the chain before showing ✓ verified</li></ul>`,
    `<h2>The vision</h2><ul><li>Tipping inside the Chrome extension, on any video site</li><li>Paid private rooms: pay-per-view movie nights with a CashTokens ticket NFT</li><li>Split tips between host and creator automatically</li><li>PUSD tips for people who want stable value</li><li>Goal: the default way friends watch together, with BCH as the tip jar</li></ul>`,
    `<h1>Thank you!</h1><p>Try it: open a room, send the link, tip the host.</p><p><a href="/">${esc(origin.replace(/^https?:\/\//, ""))}</a></p>`,
  ];
  const body = `<div class="deck">${slides
    .map((s, i) => `<section class="slide"><span class="num">${i + 1}/${slides.length}</span>${s}</section>`)
    .join("")}</div>`;
  return shell("BCH Kino · Presentation", body);
}

export function notFoundPage(origin) {
  return shell(
    "Not found · BCH Kino",
    `<div class="wrap" style="padding:60px 20px;text-align:center"><h2>Page not found</h2><p><a class="btn" href="/">Back to BCH Kino</a></p></div>`
  );
}
