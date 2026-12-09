// The page world cannot read extension storage, so settings are passed to it as an event
const readSettings = () => {
    chrome.storage.sync.get({ bindings: defaultBindings, scheme: defaultScheme, underlay: defaultCustomSet, customSet: defaultCustomSet, panelSeen: false }, (settings) => {
        window.dispatchEvent(new CustomEvent("tanktrouble-remap-settings", { detail: JSON.stringify(settings) }));
    });
};

readSettings();
chrome.storage.onChanged.addListener(readSettings);
