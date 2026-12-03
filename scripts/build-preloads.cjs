"use strict";

// Gera electron/preload.bundle.cjs: o preload do Electron roda com
// sandbox: true, onde `require` de arquivos locais não existe. Por isso o
// desktop-ui.cjs é embutido no próprio preload antes do empacotamento.

const fs = require("node:fs");
const path = require("node:path");

const electronDir = path.join(__dirname, "..", "electron");
const preloadPath = path.join(electronDir, "preload.cjs");
const uiPath = path.join(electronDir, "desktop-ui.cjs");
const outputPath = path.join(electronDir, "preload.bundle.cjs");

const requireLine = 'const installDesktopUi = require("./desktop-ui.cjs");';

function build() {
    const preload = fs.readFileSync(preloadPath, "utf8");
    const ui = fs.readFileSync(uiPath, "utf8");

    if (!preload.includes(requireLine)) {
        throw new Error(`build-preloads: ${preloadPath} não importa desktop-ui.cjs como esperado.`);
    }

    const inlinedUi = ui.replace(
        "module.exports = function installDesktopUi(ipcRenderer) {",
        "const installDesktopUi = function installDesktopUi(ipcRenderer) {");

    if (inlinedUi === ui) {
        throw new Error(`build-preloads: ${uiPath} não exporta installDesktopUi como esperado.`);
    }

    const banner = "// Gerado por scripts/build-preloads.cjs a partir de preload.cjs + desktop-ui.cjs.\n";
    fs.writeFileSync(outputPath, banner + preload.replace(requireLine, inlinedUi), "utf8");
    return outputPath;
}

if (require.main === module) {
    const output = build();
    console.log(`Preload empacotado: ${path.relative(process.cwd(), output)}`);
}

module.exports = { build };
