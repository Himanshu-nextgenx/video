const path = require("node:path");

// Only Fiber needs Clock compatibility. Do not alias Three for other imports.
module.exports = (root) => (config) => {
  config.module.rules.push({
    test: /[\\/]@react-three[\\/]fiber[\\/]dist[\\/]/,
    resolve: { alias: { "three$": path.join(root, "src/fiber-three.ts") } },
  });
  return config;
};
