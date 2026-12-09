let bindings = {};
let capturingAction = null;
const defaultMessage = "Click a key, then press the new one. Esc cancels.";

const populateRows = () => {
    const list = document.getElementById("bindings");
    list.replaceChildren();
    for (const action in actionLabels) {
        const row = document.createElement("div");
        row.className = "row";

        const label = document.createElement("span");
        label.textContent = actionLabels[action];

        const button = document.createElement("button");
        if (action === capturingAction) {
            button.textContent = "Press a key";
            button.classList.add("capturing");
        } else {
            button.textContent = getKeyName(bindings[action]);
        }
        button.addEventListener("click", () => {
            capturingAction = action;
            document.getElementById("message").textContent = `Press a new key for ${actionLabels[action]}, or Esc to cancel`;
            populateRows();
        });

        row.append(label, button);
        list.append(row);
    }
};

const applyCapturedKey = (event) => {
    if (capturingAction === null) {
        return;
    }
    event.preventDefault();

    const reason = getReservedReason(event.code);
    if (reason !== undefined) {
        document.getElementById("message").textContent = `${reason}, pick another key`;
        return;
    }
    document.getElementById("message").textContent = defaultMessage;
    if (event.code !== "Escape") {
        applyBinding(bindings, capturingAction, event.code);
        chrome.storage.sync.set({ bindings: bindings });
    }

    capturingAction = null;
    populateRows();
};

document.addEventListener("keydown", applyCapturedKey);

document.getElementById("reset").addEventListener("click", () => {
    bindings = { ...defaultBindings };
    capturingAction = null;
    document.getElementById("message").textContent = defaultMessage;
    chrome.storage.sync.set({ bindings: bindings });
    populateRows();
});

Promise.all([readKeyLayout(), chrome.storage.sync.get({ bindings: defaultBindings })]).then(([, settings]) => {
    bindings = settings.bindings;
    populateRows();
});
