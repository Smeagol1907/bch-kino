# BCH Kino

**Watch any video in perfect sync with friends, chat, and tip the host in Bitcoin Cash.**

Built for [BCH BLAZE 2026](https://dorahacks.io/hackathon/bchblaze2026) (Mainnet track).

- Live demo: https://bch-kino.privkinosu.workers.dev
- Presentation: https://bch-kino.privkinosu.workers.dev/deck

## Try it in 30 seconds

1. Open the demo and press **Start a watch party**.
2. Open the same room link in a second tab or on your phone (or send it to a friend).
3. Press play in one tab. The other follows, to the frame. Pause, seek, change speed: everyone stays together. Paste a YouTube, Vimeo, VK Video or Twitch link, or any video file / HLS stream, with **Change video**.
4. The host sets a tip address (paste one, or connect Paytaca / Cashonize with **WizardConnect**).
5. Anyone in the room presses **Send tip**: scan the QR with any BCH wallet, or pay with the connected WizardConnect wallet in one tap. The tip shows up in the chat for everyone, marked **✓ verified on chain**.

## What it does with Bitcoin Cash

| Feature | How |
| --- | --- |
| Host payout address | Pasted, or read from the host's wallet over WizardConnect (receive path, index 0) |
| Tip with any wallet | BIP21 `bitcoincash:` QR / deep link, payment detected from the chain |
| Tip with WizardConnect | The app collects the wallet's UTXOs (from its xpubs, via Fulcrum), builds the transaction with libauth, sends a `sign_transaction_request` with `inputPaths`; the wallet signs and broadcasts |
| Live payment detection | Browsers subscribe to the host address (`blockchain.scripthash.subscribe`) and read new transactions |
| Trustless tip feed | Every viewer re-downloads each tip transaction and checks the output to the host before showing ✓ verified; the server cannot fake a tip |
| No custody | The server never holds keys or funds; payments go wallet to wallet |

Token UTXOs are never spent by a tip (they are filtered out), and change goes back to the wallet's change path.

## Architecture

```
browser (web/)                       Cloudflare Worker (src/)
 ├─ sync.js   video sync engine  ⇄   Durable Object per room: playback state,
 ├─ app.js    room UI, chat           chat, members, tip feed (WebSocket)
 ├─ wallet.js WizardConnect dapp ⇄   Nostr relay  ⇄  Paytaca / Cashonize
 ├─ bch.js    libauth tx building
 └─ electrum.js Fulcrum client   ⇄   public Fulcrum servers (BCH mainnet)
```

**Video platforms.** YouTube, Vimeo, VK Video and Twitch play through their official embed APIs (IFrame Player API, player.js, VK videoplayer.js, Twitch embed v1), each wrapped in an adapter that looks like an HTML5 video to the sync engine. These players only support fixed speeds, so drift there is corrected by seeking. Twitch live channels sync play/pause only (everyone is already at "now"). `.m3u8` streams play through hls.js. Dailymotion and Rutube were evaluated but left out: Dailymotion's current player API needs a publisher player ID, and Rutube embeds did not load from our test network.

**Sync engine.** The room keeps one authoritative state `{paused, pos, rate, at}` stamped with server time. Each client estimates its clock offset (NTP-style), computes where the video should be now, and steers toward it: drift above 0.2 s is corrected by nudging `playbackRate` ±5% (no visible jump), above 1.5 s by a seek that learns the device's seek latency. If a viewer buffers for more than 1.8 s the whole room waits. Changes that were not caused by the viewer (autoplay, scripts) are reverted to the room state.

## Run it yourself

```bash
npm install
npm run dev        # builds web/ into src/client_bundle.js and starts wrangler dev
npm run deploy     # deploys to your Cloudflare account (free plan is enough)
```

Edit `src/config.js` for the banner links (presentation, GitHub, EMBER vote address).

## Tests

```bash
node test/tx.test.mjs      # builds tip transactions, signs them like a wallet, verifies with libauth's BCH VM
python3 test/e2e.py        # 3 browsers + worker + fake Fulcrum + local Nostr relay + 2 simulated WizardConnect wallets
```

**Mainnet check (22 Nov 2026):** a real WizardConnect tip from Paytaca, built by the app and signed by the wallet: [9be84bfd…a63e9f](https://blockchair.com/bitcoin-cash/transaction/9be84bfda5648d270cd4963ab9a920971af570ac86844c7bfb570d1d68a63e9f) (0.0005 BCH to the host, change back to the wallet's change path, 226 sat fee).

The end-to-end test (79 checks) covers sync (play, seek, pause, late joiners, buffering), YouTube, Vimeo, VK Video and Twitch links (with stand-in players), chat, host payout over WizardConnect, QR tips, WizardConnect tips (signed transaction verified by a BCH VM on the fake node), insufficient-funds errors, anonymous external payments and session resume after reload.

## What was built during BLAZE

Everything in this repository was written during the hackathon. The sync idea and server design come from a private watch-party Chrome extension I wrote on 19 to 21 November 2026 (also during the BLAZE period) for long-distance movie nights. That private version had no Bitcoin Cash features and is not public. New for BLAZE: this web app, all BCH features (tipping, WizardConnect, Fulcrum payment detection, on-chain verification), the tests and the presentation.

## Credits

- Sample films © Blender Foundation, CC BY 3.0, from Wikimedia Commons and the official Blender YouTube channel.
- [libauth](https://libauth.org), [WizardConnect](https://gitlab.com/riftenlabs/lib/wizardconnect) by Riften Labs, [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator).
- Built with help from AI coding tools.

## License

MIT
