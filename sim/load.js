const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = { console, Math, module: undefined };
vm.createContext(ctx);
for (const f of ["data.js", "levels.js", ...(process.env.RAW ? [] : ["balance.js"]), "engine.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8").replace(/^const (\w+) =/gm, "var $1 ="), ctx);
module.exports = ctx;
