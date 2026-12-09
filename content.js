(() => {
    // Key the game receives for each action, per control set
    const targets = {
        arrows: {
            up: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
            down: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
            left: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
            right: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
            fire: { key: " ", code: "Space", keyCode: 32 }
        },
        wasd: {
            up: { key: "w", code: "KeyW", keyCode: 87 },
            down: { key: "s", code: "KeyS", keyCode: 83 },
            left: { key: "a", code: "KeyA", keyCode: 65 },
            right: { key: "d", code: "KeyD", keyCode: 68 },
            fire: { key: "q", code: "KeyQ", keyCode: 81 }
        }
    };
    let bindings = {};
    let scheme = "arrows";
    let customSet = "arrows";

    const applyRemap = (event) => {
        if (!event.isTrusted || !(event.target instanceof Element) || isTyping(event.target) || isRebinding(event)) {
            return;
        }
        const target = getTarget(event.code);
        if (target === undefined) {
            // Custom keys replace the game's own keys of the set they play on
            if (scheme === "custom" && isCustomSetKey(event.keyCode)) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
            return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();

        const remapped = new KeyboardEvent(event.type, {
            key: target.key,
            code: target.code,
            repeat: event.repeat,
            bubbles: true,
            cancelable: true
        });
        // The game reads the legacy keyCode/which, which the constructor cannot set
        Object.defineProperty(remapped, "keyCode", { get: () => target.keyCode });
        Object.defineProperty(remapped, "which", { get: () => target.keyCode });
        event.target.dispatchEvent(remapped);
    };

    const isTyping = (element) => {
        if (element.isContentEditable) {
            return true;
        }
        const tagName = element.tagName;
        return tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT";
    };

    // Keys pressed in the in-game rebinding panel go to the panel, while releases still reach the game
    const isRebinding = (event) => {
        return event.type === "keydown" && event.target.closest(".tanktrouble-remap-panel") !== null;
    };

    // On Mouse controls there are no game keys to send, so nothing is changed
    const getTarget = (code) => {
        const set = targets[scheme === "custom" ? customSet : scheme];
        if (set === undefined) {
            return undefined;
        }
        for (const action in bindings) {
            if (bindings[action] === code) {
                return set[action];
            }
        }
        return undefined;
    };

    // Goes by keyCode, which also catches numpad keys that send arrows while Num Lock is off
    const isCustomSetKey = (keyCode) => {
        for (const action in targets[customSet]) {
            if (targets[customSet][action].keyCode === keyCode) {
                return true;
            }
        }
        return false;
    };

    window.addEventListener("tanktrouble-remap-settings", (event) => {
        try {
            const settings = JSON.parse(event.detail);
            bindings = settings.bindings;
            scheme = settings.scheme;
            customSet = settings.customSet;
        } catch {
            // not the extension's own message
        }
    });
    window.addEventListener("keydown", applyRemap, true);
    window.addEventListener("keyup", applyRemap, true);
})();
