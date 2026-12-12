# Mirage Blade — Web Edition (GitHub + Cloudflare Pages Ready)

A standalone, zero-build HTML5 Canvas & JavaScript edition of **Mirage Blade** (7 Persian-citadel action-platformer missions with original copyright-free anime characters).

## Quick Deploy to Cloudflare Pages via GitHub
1. Upload the contents of this `web/` folder to a GitHub repository (either directly at the repository root, or inside a `/web` folder).
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select your repository.
3. Set:
   - **Framework preset**: `None`
   - **Build command**: *(leave blank)*
   - **Build output directory**: `web` (or `/` if you placed these files at the repository root)
4. Click **Save and Deploy**.

## Controls
- **Mobile Touch**: Left/Right pads, **JUMP**, **ROLL**, **PARRY** (block incoming strikes to stagger enemies), **STRIKE** (3-hit combo), and contextual **PULL LEVER / ENTER PORTAL**.
- **Keyboard**: `A`/`D` or Left/Right Arrows to move, `W`/`Up`/`Space` to jump, `S`/`Down` to roll, `J`/`F` to strike, `K`/`Shift` to parry, `E` to pull levers/enter portals, `Esc` to pause.
- **Upper Menu**: Quick access to **Pause**, **Creator Info** (Jisan, `jisanyx@gmail.com`, WhatsApp `+8801344224546`), **Sound**, **Fullscreen Landscape**, and **Exit**.
