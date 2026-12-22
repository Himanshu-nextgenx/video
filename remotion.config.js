const { Config } = require("@remotion/cli/config");
Config.overrideWebpackConfig(require("./scripts/fiber-config.cjs")(process.cwd()));
