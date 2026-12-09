// Game action mapped to the physical key you press (event.code)
const defaultBindings = {
    up: "Numpad8",
    down: "Numpad5",
    left: "Numpad4",
    right: "Numpad6",
    fire: "KeyX"
};

// Control set chosen in the TankTrouble settings
const defaultScheme = "arrows";

// Game set Custom keys plays on underneath, arrows or wasd
const defaultCustomSet = "arrows";

// Shared by the popup and the in-game panel
const actionLabels = {
    up: "Forward",
    down: "Backward",
    left: "Turn left",
    right: "Turn right",
    fire: "Fire"
};

// A key already in use swaps over to the action being changed
const applyBinding = (bindings, action, code) => {
    for (const other in bindings) {
        if (bindings[other] === code) {
            bindings[other] = bindings[action];
        }
    }
    bindings[action] = code;
};

// Keys that would also set off something in the game, the browser or Windows
const getReservedReason = (code) => {
    const reasons = {
        Enter: "Enter opens the chat",
        NumpadEnter: "Enter opens the chat",
        Tab: "Tab moves between buttons on the page",
        ShiftLeft: "Pressing Shift five times turns on Windows Sticky Keys",
        ShiftRight: "Pressing Shift five times turns on Windows Sticky Keys",
        ControlLeft: "Ctrl with other keys runs browser shortcuts",
        ControlRight: "Ctrl with other keys runs browser shortcuts",
        AltLeft: "Alt opens the browser menu",
        AltRight: "Alt opens the browser menu",
        MetaLeft: "This key opens the Windows menu",
        MetaRight: "This key opens the Windows menu",
        ContextMenu: "This key opens the right-click menu",
        NumLock: "Num Lock changes what the numpad keys send",
        CapsLock: "Caps Lock changes what you type in the chat",
        PrintScreen: "Windows takes Print Screen"
    };
    if (code === "") {
        return "This key doesn't tell the browser which key it is";
    }
    if (/^F\d+$/.test(code)) {
        return "Function keys are used by the browser";
    }
    if (/^(Audio|Media|Browser|Launch|Power|Sleep|WakeUp|Eject)/.test(code)) {
        return "This key controls your computer or browser";
    }
    return reasons[code];
};

// What each key prints on this keyboard's layout, so a UK # key isn't shown as \
let keyLayout = null;
const readKeyLayout = () => {
    if (navigator.keyboard === undefined) {
        return Promise.resolve();
    }
    return navigator.keyboard.getLayoutMap().then((layout) => {
        keyLayout = layout;
    }).catch(() => {});
};

// The character a letter, digit or symbol key prints, in capitals
const getKeyChar = (code) => {
    if (keyLayout === null || code.startsWith("Numpad") || !keyLayout.has(code)) {
        return undefined;
    }
    return keyLayout.get(code).toUpperCase();
};

const getKeyName = (code) => {
    const char = getKeyChar(code);
    if (char !== undefined) {
        return char;
    }
    if (code.startsWith("Key")) {
        return code.slice(3);
    }
    if (code.startsWith("Digit")) {
        return code.slice(5);
    }
    if (code.startsWith("Numpad")) {
        return "Numpad " + code.slice(6);
    }
    return code.replace(/([a-z])([A-Z])/g, "$1 $2");
};
