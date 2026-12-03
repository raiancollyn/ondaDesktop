"use strict";

// Hook do electron-builder: garante o preload empacotado mesmo quando o
// empacotamento é chamado direto (npx electron-builder), como no CI.

module.exports = async function beforePack() {
    const { build } = require("./build-preloads.cjs");
    build();
};
