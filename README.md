# TankTrouble Remap

Play TankTrouble with your own keys instead of Arrows + Space, WASD + Q or the mouse. A browser extension for Chrome and Brave.

It's a separate extension, not part of [TankTrouble Color Lab](https://github.com/wazzey/tanktrouble-color-lab), so you don't need Color Lab to use it. If enough players would like it built into Color Lab, it can be added later.

It adds a **Custom keys** choice next to the game's own controls, on the "Select your controls" screen when you log in and in the Change controls box on your tank. The picture shows your keys, sized like the keys on a real keyboard, labelled as on your own keyboard's layout, with numpad keys marked "num" (or "N", as in N8, on the small pictures).

<p align="center">
  <img src="images/controls.png" alt="Custom keys in the game's controls box" height="300">
  <img src="images/panel.png" alt="The Custom keys panel" height="300">
</p>

**[⬇ Download TankTrouble Remap](https://github.com/wazzey/tanktrouble-remap/archive/refs/heads/main.zip)** (a zip of the latest version; install steps below)

## Install

1. [Download the zip](https://github.com/wazzey/tanktrouble-remap/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` (or `brave://extensions`) and turn on Developer mode.
3. Click **Load unpacked** and choose the `tanktrouble-remap-main` folder with `manifest.json` inside it. Windows may put it inside another folder of the same name.
4. Refresh TankTrouble.

To update, download it again from the same link, copy the new files over the ones in your old folder and press the reload button on the extensions page. A different folder counts as a new extension, so your keys would go back to the defaults.

## Use

- **Left-click** Custom keys to play with your keys.
- **Right-click** Custom keys, or the controls button on your tank, to change them. Click an action, press the new key, then click Done or press Esc.
- **Plays on** in the panel picks the game set Custom keys runs on underneath, Arrows + Space or WASD + Q. If another player on the same computer already has that set when you pick Custom keys, the other one is used. Only one player at a time can be on Custom keys.
- The extension's toolbar popup changes the same keys, so you can set them up before a game.

<p align="center"><img src="images/popup.png" alt="The toolbar popup" width="278"></p>

The default keys are Numpad 8, 5, 4 and 6 to move and X to fire.

While you are on Custom keys, the real keys of the set it runs on don't move your tank. On Arrows or WASD, your keys work alongside the game's own. On Mouse, keys are left alone. Keys typed into chat or any other text box are never changed, and nothing happens outside the TankTrouble tab.

## Keys you can't use

These keys also do something else, so the panel refuses them and says why.

| Key | Why |
| --- | --- |
| Enter, Numpad Enter | Opens the chat |
| F1 to F12 | Used by the browser |
| Tab | Moves between buttons on the page |
| Shift | Pressing it five times turns on Windows Sticky Keys |
| Ctrl | Ctrl with other keys runs browser shortcuts |
| Alt | Opens the browser menu |
| Windows | Opens the Windows menu |
| Menu | Opens the right-click menu |
| Num Lock | Changes what the numpad keys send |
| Caps Lock | Changes what you type in the chat |
| Print Screen | Windows takes it |
| Volume, media, browser and launch keys | They control your computer or browser |

Esc can't be used either, since it leaves the game and cancels in the panel. If another player on the same computer is on Arrows + Space or WASD + Q, the in-game panel also refuses that set's keys.

## Fair play

The extension only changes which key does which action. Each press is still one press, with no auto-fire, macros or aiming help. Custom keys plays on one of the game's own sets, so the game receives the same arrow and Space, or WASD and Q, presses as if you pressed them yourself.

The extension makes no network requests. Your keys are saved in the browser's extension storage, which your browser syncs if you have sync turned on.

## How it works

- `content.js` runs in the page. It swaps each key you press for the game key of the same action, and leaves text boxes and the rebinding panel alone.
- `ingame.js` adds Custom keys to the game's controls pickers, draws its pictures from the game's own key artwork, and opens the rebinding panel.
- `bridge.js` passes your saved settings to the page, which can't read extension storage itself.
- `defaults.js` holds the default keys, the action names and the list of keys you can't use, shared by the panel and the popup.

## Licence

[GPL-3.0](LICENSE)