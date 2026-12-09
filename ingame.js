// Adds a Custom keys choice to the game's two controls pickers. Custom keys plays on the game's Arrows or WASD set underneath
const gameSetIds = { arrows: "arrowKeys", wasd: "WASDKeys" };
let scheme = defaultScheme;
let bindings = defaultBindings;
let underlay = defaultCustomSet;
let customSet = defaultCustomSet;
let panelSeen = true;
let capturingAction = null;
let tileArt = null;
let customTileUrl = null;
let setButtons = null;
let customButton = null;
let boxOwnSet = null;
let tankInfoControls = null;
let setOptions = null;
let customOption = null;
let overlayObserver = null;

const readBody = (records, observer) => {
    const box = document.getElementById("controlsBox");
    if (box !== null && customButton === null) {
        readControlsBox(box);
    }
    const overlay = document.getElementById("overlay");
    if (overlay !== null && overlayObserver === null) {
        overlayObserver = new MutationObserver(() => readControlsOverlay(overlay));
        overlayObserver.observe(overlay, { childList: true });
    }
    const tankInfo = document.getElementById("tankinfo");
    if (tankInfo !== null && tankInfoControls === null) {
        readTankInfo(tankInfo);
    }
    if (customButton !== null && overlayObserver !== null && tankInfoControls !== null) {
        observer.disconnect();
    }
};

// The controls button in your tank info, which the game redraws with your set's picture each time it opens
const readTankInfo = (tankInfo) => {
    const icon = tankInfo.querySelector(".button img.standard[src*='/tankInfo/arrowKeys-'], .button img.standard[src*='/tankInfo/WASDKeys-'], .button img.standard[src*='/tankInfo/mouse-']");
    if (icon === null) {
        return;
    }
    tankInfoControls = icon.closest(".button");
    new MutationObserver(applyTankInfoIcon).observe(tankInfoControls, { attributes: true, subtree: true, attributeFilter: ["src"] });
    applyTankInfoIcon();
};

// While on Custom keys, the picture of the set it plays on is swapped for your keys
const applyTankInfoIcon = () => {
    const icon = tankInfoControls.querySelector("img.standard");
    if (icon === null) {
        return;
    }
    const showsCustomSet = icon.src.includes(`/tankInfo/${gameSetIds[customSet]}-`);
    if (scheme !== "custom" || (!showsCustomSet && !icon.src.startsWith("data:"))) {
        return;
    }
    if (showsCustomSet) {
        readTileArt(icon);
    }
    if (customTileUrl === null) {
        populateCustomTile();
        return;
    }
    for (const image of tankInfoControls.querySelectorAll("img")) {
        if (image.src !== customTileUrl) {
            image.src = customTileUrl;
        }
    }
};

// The small Arrows or WASD picture is drawn on for Custom keys, preferring Arrows, copied from wherever the game shows it
const readTileArt = (image) => {
    const set = image.src.includes("/tankInfo/arrowKeys-") ? "arrows" : "wasd";
    if (tileArt === null || (tileArt.set === "wasd" && set === "arrows")) {
        tileArt = { set: set, image: new Image() };
        tileArt.image.src = image.src;
        customTileUrl = null;
    }
};

const readControlsBox = (box) => {
    setButtons = {};
    for (const set in gameSetIds) {
        setButtons[set] = box.querySelector(`img[src*='/${gameSetIds[set]}-']`).closest(".button");
    }
    applySchemeSync(box.querySelectorAll(".button"));

    customButton = setButtons.arrows.cloneNode(true);
    customButton.style.display = "";
    customButton.addEventListener("mouseup", (event) => {
        if (event.button === 0) {
            applyCustomScheme(setButtons);
        }
    });
    customButton.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        populatePanel();
    });
    setButtons.arrows.parentElement.append(customButton);
    if (!panelSeen) {
        applyNote(customButton, "NEW", "position: absolute; top: -6px; right: -10px; padding: 1px 4px; border-radius: 6px; background: #e53935; color: #fff; font: 11px TankTrouble");
    }
    readTileArt(setButtons.arrows.querySelector("img.standard"));
    populateCustomTile();

    // The game hides the set of the player whose box it is, which tells whose box it is.
    // For the Custom keys player the set it plays on stays pickable as a way out
    new MutationObserver(() => {
        if (box.style.display === "none") {
            boxOwnSet = null;
            return;
        }
        if (boxOwnSet === null) {
            boxOwnSet = "other";
            for (const set in setButtons) {
                if (setButtons[set].style.display === "none") {
                    boxOwnSet = set;
                }
            }
        }
        if (scheme === "custom" && boxOwnSet === customSet) {
            setButtons[customSet].style.display = "";
        }
    }).observe(box, { attributes: true, attributeFilter: ["style"] });
};

const readControlsOverlay = (overlay) => {
    const options = overlay.querySelector(".controls .options");
    if (options === null) {
        return;
    }
    overlayObserver.disconnect();

    setOptions = {};
    for (const set in gameSetIds) {
        setOptions[set] = options.querySelector(`img[src*='/${gameSetIds[set]}-']`).closest(".option");
    }
    applySchemeSync(options.querySelectorAll(".option"));

    customOption = setOptions.arrows.cloneNode(true);
    customOption.classList.remove("selected");
    customOption.addEventListener("mouseup", (event) => {
        if (event.button === 0 && !customOption.classList.contains("disabled")) {
            applyCustomScheme(setOptions);
        }
    });
    customOption.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        populatePanel();
    });
    // Pressing it while selected would show its pressed and selected pictures side by side
    customOption.addEventListener("mousedown", (event) => {
        if (event.button !== 0 || !customOption.classList.contains("selected")) {
            return;
        }
        customOption.classList.remove("selected");
        document.addEventListener("mouseup", applyOptionState, { once: true });
    });
    options.append(customOption);
    if (!panelSeen) {
        applyNote(customOption, "New: right-click to pick your own keys", "margin-top: 4px; text-align: center; color: #fff; font: 16px TankTrouble");
    }
    populateCustomOption();

    // While you are on Custom keys, the set it plays on is drawn as a free choice and Custom keys takes its outline
    const style = document.createElement("style");
    style.textContent = `
        #overlay .controls .option.tanktrouble-remap-held { opacity: 1 !important; }
        #overlay .controls .option.tanktrouble-remap-held .selected { display: none !important; }
        #overlay .controls .option.tanktrouble-remap-held .standard { display: inherit !important; }`;
    document.head.append(style);

    applyOptionState();
    for (const set in setOptions) {
        new MutationObserver(applyOptionState).observe(setOptions[set], { attributes: true, attributeFilter: ["class"] });
    }
};

// Runs before the game's own click handler, so the pick is known when the game redraws its options
const applySchemeSync = (elements) => {
    for (const element of elements) {
        element.addEventListener("mouseup", (event) => {
            const held = element.classList.contains("tanktrouble-remap-held");
            if (!event.isTrusted || (element.classList.contains("disabled") && !held) || isOtherPlayersPick(element)) {
                return;
            }
            scheme = getSetOf(element);
            chrome.storage.sync.set({ scheme: scheme });
            // Your own set while on Custom keys is marked in use, which would make the game ignore this pick
            if (held) {
                element.classList.remove("disabled");
            }
            if (customOption !== null) {
                applyOptionState();
            }
        }, true);
    }
};

const getSetOf = (element) => {
    if (element.querySelector("img[src*='/WASDKeys-']") !== null) {
        return "wasd";
    }
    return element.querySelector("img[src*='/mouse-']") === null ? "arrows" : "mouse";
};

// While you are on Custom keys, a pick by another player on this computer must not change your setting
const isOtherPlayersPick = (element) => {
    if (scheme !== "custom") {
        return false;
    }
    if (element.closest("#controlsBox") !== null) {
        return boxOwnSet !== customSet;
    }
    return isTakenByOther(setOptions[customSet]);
};

// Custom keys takes your chosen set, or the other one when another player has it and it is free
const applyCustomScheme = (setElements) => {
    const otherSet = underlay === "arrows" ? "wasd" : "arrows";
    customSet = underlay;
    if (isSetTaken(setElements, underlay) && !isSetTaken(setElements, otherSet)) {
        customSet = otherSet;
    }
    scheme = "custom";
    const element = setElements[customSet];
    // The game marks your own set in use and ignores picking it again, so Custom keys clears that first
    if (element.classList.contains("selected")) {
        element.classList.remove("disabled");
    }
    element.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
    chrome.storage.sync.set({ scheme: scheme, customSet: customSet });
};

const isSetTaken = (setElements, set) => {
    const element = setElements[set];
    if (element.closest("#controlsBox") !== null) {
        return readInputSets().includes(gameSetIds[set]) && boxOwnSet !== set;
    }
    return isTakenByOther(element);
};

// The game marks every set in use, and your own one is also selected
const isTakenByOther = (option) => {
    return option.classList.contains("disabled") && !option.classList.contains("selected");
};

// Works out Custom keys' look from the game's own marks on its sets each time the game redraws them for a player
const applyOptionState = () => {
    const setOption = setOptions[customSet];
    // Your fire key reaches the game as that set's fire key, so the press it shows there belongs to Custom keys
    if (scheme === "custom" && setOption.classList.contains("active")) {
        setOption.classList.remove("active");
        customOption.classList.add("active");
        document.addEventListener("keyup", () => {
            customOption.classList.remove("active");
            applyOptionState();
        }, { once: true });
    }
    const onCustom = scheme === "custom" && setOption.classList.contains("selected");
    // A pressed option that is also selected or down would show two pictures side by side
    const pressed = customOption.classList.contains("active") || customOption.matches(":active");
    for (const set in setOptions) {
        setOptions[set].classList.toggle("tanktrouble-remap-held", onCustom && set === customSet);
    }
    customOption.classList.toggle("selected", onCustom && !pressed);
    customOption.classList.toggle("down", setOption.classList.contains("down") && !onCustom);
    // Unavailable while another player is on Custom keys, or when other players have both sets it can play on
    const otherOnCustom = scheme === "custom" && isTakenByOther(setOption);
    customOption.classList.toggle("disabled", otherOnCustom || (isTakenByOther(setOptions.arrows) && isTakenByOther(setOptions.wasd)));
};

const applyNote = (element, text, style) => {
    const note = document.createElement("div");
    note.className = "tanktrouble-remap-note";
    note.textContent = text;
    note.style.cssText = style + "; pointer-events: none";
    element.append(note);
};

const populatePanel = () => {
    if (!panelSeen) {
        panelSeen = true;
        chrome.storage.sync.set({ panelSeen: true });
        for (const element of [customButton, customOption]) {
            if (element === null) {
                continue;
            }
            const note = element.querySelector(".tanktrouble-remap-note");
            if (note !== null) {
                note.remove();
            }
        }
    }

    // Styled like the game's own overlays, using its font and blue buttons
    const panel = document.createElement("div");
    panel.className = "tanktrouble-remap-panel";
    panel.tabIndex = -1;
    panel.style.cssText = "position: fixed; inset: 0; z-index: 10001; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.8); color: #fff; font-family: TankTrouble; text-align: center; outline: none";
    panel.innerHTML = `
        <div>
            <div style="font-size: 2em; margin: 10px 0">Custom keys</div>
            <div class="message" style="font-size: 1.2em; margin-bottom: 20px"></div>
            <div class="rows" style="display: inline-grid; grid-template-columns: auto auto; gap: 10px 30px; align-items: center; text-align: left; font-size: 1.2em"></div>
            <div style="margin-top: 22px; font-size: 1.2em">Plays on
                <button class="medium set" data-set="arrows" style="margin: 0 5px">Arrows</button>
                <button class="medium set" data-set="wasd" style="margin: 0 5px">WASD</button>
            </div>
            <div style="margin-top: 8px; opacity: 0.7">Used the next time you pick Custom keys. If another player has it, the other set is used</div>
            <div style="margin-top: 25px">
                <button class="medium warning reset" style="margin: 0 5px">Reset</button>
                <button class="medium done" style="margin: 0 5px">Done</button>
            </div>
            <div style="margin-top: 20px; opacity: 0.7">Right-click the controls button on your tank to come back here</div>
        </div>`;

    panel.addEventListener("click", (event) => {
        if (event.target === panel) {
            panel.remove();
        }
    });
    panel.addEventListener("keydown", (event) => applyPanelKey(event, panel));
    panel.querySelector(".done").addEventListener("click", () => panel.remove());
    for (const button of panel.querySelectorAll(".set")) {
        button.addEventListener("click", () => {
            underlay = button.dataset.set;
            chrome.storage.sync.set({ underlay: underlay });
            populatePanelRows(panel);
        });
    }
    panel.querySelector(".reset").addEventListener("click", () => {
        bindings = { ...defaultBindings };
        capturingAction = null;
        chrome.storage.sync.set({ bindings: bindings });
        populatePanelRows(panel);
    });

    capturingAction = null;
    document.body.append(panel);
    populatePanelRows(panel);
};

const populatePanelRows = (panel) => {
    const rows = panel.querySelector(".rows");
    rows.replaceChildren();
    for (const action in actionLabels) {
        const label = document.createElement("span");
        label.textContent = actionLabels[action];

        const button = document.createElement("button");
        button.className = "medium";
        button.style.minWidth = "150px";
        if (action === capturingAction) {
            button.textContent = "Press a key";
            button.disabled = true;
        } else {
            button.textContent = getKeyName(bindings[action]);
        }
        button.addEventListener("click", () => {
            capturingAction = action;
            populatePanelRows(panel);
        });
        rows.append(label, button);
    }

    for (const button of panel.querySelectorAll(".set")) {
        button.style.opacity = button.dataset.set === underlay ? "1" : "0.4";
    }

    if (capturingAction === null) {
        panel.querySelector(".message").textContent = "Click a key, then press the new one";
    } else {
        panel.querySelector(".message").textContent = `Press a new key for ${actionLabels[capturingAction]}, or Esc to cancel`;
    }
    // Keeps key presses on the panel, away from the game
    panel.focus();
};

const applyPanelKey = (event, panel) => {
    event.stopPropagation();
    if (capturingAction === null) {
        if (event.code === "Escape") {
            panel.remove();
        }
        return;
    }
    event.preventDefault();
    let reason = getReservedReason(event.code);
    // Keys of a set another player on this computer is on would take theirs
    const setKeys = { arrows: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"], wasd: ["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ"] };
    const ownSet = scheme === "custom" ? customSet : scheme;
    for (const set in setKeys) {
        if (set !== ownSet && setKeys[set].includes(event.code) && readInputSets().includes(gameSetIds[set])) {
            reason = `Another player on this computer uses ${set === "arrows" ? "Arrows + Space" : "WASD + Q"}`;
        }
    }
    if (reason !== undefined) {
        panel.querySelector(".message").textContent = `${reason}, pick another key`;
        return;
    }
    if (event.code !== "Escape") {
        applyBinding(bindings, capturingAction, event.code);
        chrome.storage.sync.set({ bindings: bindings });
    }
    capturingAction = null;
    populatePanelRows(panel);
};

// Control sets the game has given its players on this computer, from its own cookie
const readInputSets = () => {
    const match = document.cookie.match(/(?:^|; )inputSetAssignments=([^;]*)/);
    if (match === null) {
        return [];
    }
    try {
        return Object.values(JSON.parse(decodeURIComponent(match[1])));
    } catch {
        return [];
    }
};

// Writes your keys over the letters or arrows on the game's small 104px keycap pictures
const populateCustomTile = () => {
    if (tileArt === null) {
        return;
    }
    const art = tileArt.image;
    const keyCentres = {
        arrows: { up: [46, 31], left: [23, 54.5], down: [51.5, 55.5], right: [79.5, 54.5] },
        wasd: { up: [51, 31], left: [21.5, 55.5], down: [52, 55.5], right: [81, 55.5] }
    }[tileArt.set];
    Promise.all([art.decode(), document.fonts.load("16px TankTrouble")]).then(() => {
        const canvas = document.createElement("canvas");
        canvas.width = art.naturalWidth;
        canvas.height = art.naturalHeight;
        const context = canvas.getContext("2d");
        context.drawImage(art, 0, 0);

        for (const action in keyCentres) {
            const [centreX, centreY] = keyCentres[action];
            context.fillStyle = "#fff";
            context.fillRect(centreX - 10, centreY - 8, 20, 16);
            const [label, , group] = getKey(bindings[action]);
            applyKeyLabel(context, group === undefined ? label : "N" + label, undefined, centreX, centreY, 18, 15);
        }

        customTileUrl = canvas.toDataURL();
        if (customButton !== null) {
            for (const image of customButton.querySelectorAll("img")) {
                image.src = customTileUrl;
            }
            const [fireLabel, , fireGroup] = getKey(bindings.fire);
            customButton.title = `Custom keys, right-click to change. Fire on ${fireGroup === undefined ? fireLabel : "Numpad " + fireLabel}`;
        }
        if (tankInfoControls !== null) {
            applyTankInfoIcon();
        }
    });
};

// Builds each key from the Space key of the game's 730x280 Arrows artwork, stretched to its real keyboard width
const populateCustomOption = () => {
    const art = {};
    for (const variant of ["standard", "down", "active", "selected"]) {
        art[variant] = setOptions.arrows.querySelector(`img.${variant}`);
    }
    const loads = [document.fonts.load("64px TankTrouble")];
    for (const variant in art) {
        loads.push(art[variant].decode());
    }

    Promise.all(loads).then(() => {
        // The down picture only presses the fire key, the active picture presses every key
        const pictures = {
            standard: { fireArt: art.standard, keyArt: art.standard, fireOffset: 0, keyOffset: 0 },
            down: { fireArt: art.down, keyArt: art.standard, fireOffset: 9, keyOffset: 0 },
            active: { fireArt: art.active, keyArt: art.active, fireOffset: 13, keyOffset: 13 },
            selected: { fireArt: art.selected, keyArt: art.selected, fireOffset: 0, keyOffset: 0 }
        };
        const bottomRow = ["fire", "left", "down", "right"];
        let units = 0;
        for (const action of bottomRow) {
            units += getKey(bindings[action])[1];
        }

        for (const variant in pictures) {
            const picture = pictures[variant];
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(20 + units * 113);
            canvas.height = 280;
            const context = canvas.getContext("2d");

            const keyLefts = {};
            let left = 10;
            for (const action of bottomRow) {
                keyLefts[action] = left;
                left += getKey(bindings[action])[1] * 113;
            }
            const upLeft = keyLefts.down + (getKey(bindings.down)[1] - getKey(bindings.up)[1]) * 113 / 2;
            applyKey(context, picture.keyArt, bindings.up, upLeft, 9, picture.keyOffset);
            for (const action of bottomRow) {
                if (action === "fire") {
                    applyKey(context, picture.fireArt, bindings.fire, keyLefts.fire, 100, picture.fireOffset);
                } else {
                    applyKey(context, picture.keyArt, bindings[action], keyLefts[action], 100, picture.keyOffset);
                }
            }

            const image = customOption.querySelector(`img.${variant}`);
            image.src = canvas.toDataURL();
            image.width = canvas.width / 2;
            image.height = canvas.height / 2;
        }
    });
};

const applyKey = (context, art, code, left, top, pressOffset) => {
    const [label, units, group] = getKey(code);
    const width = units * 113 + 6.5;
    const middle = width - 55;
    context.drawImage(art, 55, 100, 37, 150, left, top, 37, 150);
    context.drawImage(art, 86, 100, 4, 150, left + 37, top, middle, 150);
    context.drawImage(art, 326, 100, 18, 150, left + 37 + middle, top, 18, 150);
    // The face runs from 12px in to 4px before the right edge, with the game's lettering centred on it
    applyKeyLabel(context, label, group, left + width / 2 + 4, top + 58.5 + pressOffset, width - 56, 60);
};

// Centres the label's ink on the keycap like the game's own lettering, shrinking it to fit.
// A group such as "num" sits small above the label, as on a real numpad key
const applyKeyLabel = (context, label, group, centreX, centreY, maxWidth, size) => {
    context.fillStyle = "#000";
    context.textAlign = "center";
    context.textBaseline = "alphabetic";

    let labelSize = group === undefined ? size : Math.round(size * 0.7);
    // The font draws arrows much smaller than its letters
    if ("↑↓←→".includes(label)) {
        labelSize = Math.round(labelSize * 1.7);
    }
    context.font = `${labelSize}px TankTrouble`;
    while (context.measureText(label).width > maxWidth && labelSize > 6) {
        labelSize -= 2;
        context.font = `${labelSize}px TankTrouble`;
    }
    const labelInk = context.measureText(label);
    const labelHeight = labelInk.actualBoundingBoxAscent + labelInk.actualBoundingBoxDescent;
    if (group === undefined) {
        applyInkCentredText(context, label, labelInk, centreX, centreY);
        return;
    }

    context.font = `${Math.round(size * 0.36)}px TankTrouble`;
    const groupInk = context.measureText(group);
    const groupHeight = groupInk.actualBoundingBoxAscent + groupInk.actualBoundingBoxDescent;
    const gap = size * 0.1;
    const blockTop = centreY - (groupHeight + gap + labelHeight) / 2;
    applyInkCentredText(context, group, groupInk, centreX, blockTop + groupHeight / 2);
    context.font = `${labelSize}px TankTrouble`;
    applyInkCentredText(context, label, labelInk, centreX, blockTop + groupHeight + gap + labelHeight / 2);
};

const applyInkCentredText = (context, text, ink, centreX, centreY) => {
    const inkX = centreX - (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft) / 2;
    const inkY = centreY + (ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2;
    context.fillText(text, inkX, inkY);
};

// Label, width in keyboard units and group, as the key looks on a real keyboard
const getKey = (code) => {
    if (code.startsWith("Numpad")) {
        const numpadKeys = {
            Numpad0: ["0", 2],
            NumpadAdd: ["+", 1],
            NumpadSubtract: ["-", 1],
            NumpadMultiply: ["*", 1],
            NumpadDivide: ["/", 1],
            NumpadDecimal: [".", 1],
            NumpadEqual: ["=", 1],
            NumpadComma: [",", 1]
        };
        const [label, units] = numpadKeys[code] ?? [code.slice(6), 1];
        return [label, units, "num"];
    }
    const specialKeys = {
        Space: ["Space", 2.5],
        Backspace: ["Back", 2],
        CapsLock: ["Caps", 1.75],
        Backslash: ["\\", 1.5],
        ArrowUp: ["↑", 1],
        ArrowDown: ["↓", 1],
        ArrowLeft: ["←", 1],
        ArrowRight: ["→", 1],
        Semicolon: [";", 1],
        Quote: ["'", 1],
        Comma: [",", 1],
        Period: [".", 1],
        Slash: ["/", 1],
        BracketLeft: ["[", 1],
        BracketRight: ["]", 1],
        Minus: ["-", 1],
        Equal: ["=", 1],
        Backquote: ["`", 1],
        IntlBackslash: ["\\", 1],
        PageUp: ["PgUp", 1],
        PageDown: ["PgDn", 1],
        Insert: ["Ins", 1],
        Delete: ["Del", 1],
        ScrollLock: ["ScrLk", 1]
    };
    const [label, units] = specialKeys[code] ?? [code.replace(/^(Key|Digit)/, "").slice(0, 5), 1];
    return [getKeyChar(code) ?? label, units];
};

// The game opens its Change controls box on any mouse button, so a right-click is kept from it
const isControlsButton = (target) => {
    return tankInfoControls !== null && tankInfoControls.contains(target);
};

document.addEventListener("mouseup", (event) => {
    if (event.button === 2 && isControlsButton(event.target)) {
        event.stopPropagation();
    }
}, true);
document.addEventListener("contextmenu", (event) => {
    if (isControlsButton(event.target)) {
        event.preventDefault();
        populatePanel();
    }
}, true);

// The set the game has for you when you play alone, in case it was changed outside these pickers (or before install)
const applyGameSet = () => {
    const sets = readInputSets();
    const set = { arrowKeys: "arrows", WASDKeys: "wasd", mouse: "mouse" }[sets[0]];
    if (sets.length !== 1 || set === undefined || set === (scheme === "custom" ? customSet : scheme)) {
        return;
    }
    scheme = set;
    chrome.storage.sync.set({ scheme: scheme });
};

let gameSetRead = false;
window.addEventListener("tanktrouble-remap-settings", (event) => {
    let settings;
    try {
        settings = JSON.parse(event.detail);
    } catch {
        return;
    }
    scheme = settings.scheme;
    bindings = settings.bindings;
    underlay = settings.underlay;
    customSet = settings.customSet;
    panelSeen = settings.panelSeen;
    if (!gameSetRead) {
        gameSetRead = true;
        applyGameSet();
    }
    populateCustomTile();
    if (customOption !== null) {
        populateCustomOption();
        applyOptionState();
    }
});
readKeyLayout().then(() => {
    populateCustomTile();
    if (customOption !== null) {
        populateCustomOption();
    }
});
document.addEventListener("DOMContentLoaded", () => {
    new MutationObserver(readBody).observe(document.body, { childList: true });
});