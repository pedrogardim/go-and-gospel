const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");
const fs = require("fs");

const config = getDefaultConfig(__dirname);

// Agregar extensiones web
config.resolver.sourceExts.push("web.tsx", "web.ts", "web.jsx", "web.js");

// Configurar nodeModulesPaths para monorepo con pnpm
// CRÍTICO: Priorizar node_modules locales sobre el workspace root
// Esto evita conflictos con dependencias del dashboard (React web vs React Native)
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");
if (!config.resolver.nodeModulesPaths) {
  config.resolver.nodeModulesPaths = [];
}
// Priorizar node_modules locales (apps/native-app/node_modules)
// pnpm con node-linker=hoisted crea node_modules tradicionales aquí
config.resolver.nodeModulesPaths.push(path.resolve(projectRoot, "node_modules"));
// Luego el workspace root como fallback
config.resolver.nodeModulesPaths.push(path.resolve(workspaceRoot, "node_modules"));

// Agregar watchFolders para que Metro pueda detectar cambios en node_modules
config.watchFolders = [
  projectRoot,
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// Habilitar resolución de symlinks (necesario para pnpm)
config.resolver.unstable_enableSymlinks = true;

// Configurar extraNodeModules para ayudar con la resolución en monorepo
if (!config.resolver.extraNodeModules) {
  config.resolver.extraNodeModules = {};
}

// Resolver paquetes problemáticos
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Resolver expo-router/entry específicamente
  if (moduleName === "expo-router/entry") {
    const entryPaths = [
      path.resolve(projectRoot, "node_modules/expo-router/entry.js"),
      path.resolve(workspaceRoot, "node_modules/expo-router/entry.js"),
    ];

    for (const entryPath of entryPaths) {
      if (fs.existsSync(entryPath)) {
        return {
          type: "sourceFile",
          filePath: entryPath,
        };
      }
    }
  }

  // Resolver @react-native/assets-registry desde workspace root
  if (moduleName.startsWith("@react-native/assets-registry")) {
    // Manejar subpaths como /registry
    const baseModule = moduleName.split("/")[0];
    const subPath = moduleName.includes("/") ? moduleName.split("/").slice(1).join("/") : "";

    const assetRegistryPaths = [
      path.resolve(projectRoot, "node_modules", baseModule),
      path.resolve(workspaceRoot, "node_modules", baseModule),
    ];

    for (const assetPath of assetRegistryPaths) {
      if (!fs.existsSync(assetPath)) continue;

      // Si hay un subpath, resolverlo
      if (subPath) {
        const subPathFile = path.join(assetPath, subPath + ".js");
        if (fs.existsSync(subPathFile)) {
          return {
            type: "sourceFile",
            filePath: subPathFile,
          };
        }
      } else {
        // Sin subpath, intentar index.js o el archivo principal
        const possiblePaths = [
          path.join(assetPath, "index.js"),
          path.join(assetPath, "registry.js"),
          assetPath + ".js",
        ];

        for (const possiblePath of possiblePaths) {
          if (fs.existsSync(possiblePath)) {
            return {
              type: "sourceFile",
              filePath: possiblePath,
            };
          }
        }
      }
    }
  }

  // Para web, evitar cargar react-native-maps (no compatible con web)
  // Basado en: https://stackoverflow.com/questions/76629674/unable-to-resolve-utilities-platform-error-with-metro-bundler
  if (platform === "web") {
    if (moduleName === "react-native-maps" || moduleName.startsWith("react-native-maps/")) {
      return {
        type: "empty",
      };
    }

    // Manejar módulos relativos dentro de react-native para web (deben usar react-native-web)
    if ((moduleName.startsWith("../") || moduleName.startsWith("./")) && context.originModulePath) {
      const originModulePath = context.originModulePath || "";
      if (
        originModulePath.includes("/react-native/") &&
        !originModulePath.includes("react-native-web")
      ) {
        // Resolver la ruta relativa desde el archivo origen
        const resolvedFromOrigin = path.resolve(path.dirname(originModulePath), moduleName);
        // Extraer la ruta relativa desde react-native/
        const reactNativeMatch = resolvedFromOrigin.match(/[\/\\]react-native[\/\\](.+)$/);
        if (reactNativeMatch) {
          const relativePath = reactNativeMatch[1];
          // Mapear a react-native-web/dist/vendor/react-native/
          const reactNativeWebPath = path.resolve(workspaceRoot, "node_modules/react-native-web");
          const vendorPath = path.join(
            reactNativeWebPath,
            "dist/vendor/react-native",
            relativePath
          );

          // Intentar encontrar el archivo con extensiones
          const extensions = [".js", ".web.js", ".ts", ".tsx"];
          for (const ext of extensions) {
            const fullPath = vendorPath + ext;
            if (require("fs").existsSync(fullPath)) {
              return {
                type: "sourceFile",
                filePath: fullPath,
              };
            }
          }
        }
      }
    }
  }

  // Para iOS/Android, evitar cargar paquetes solo-web
  if (platform !== "web") {
    if (
      moduleName.startsWith("@vis.gl/") ||
      moduleName === "@googlemaps/react-wrapper" ||
      moduleName === "@googlemaps/js-api-loader"
    ) {
      return {
        type: "empty",
      };
    }
  }

  // Manejar módulos que empiezan con ./node_modules (monorepo)
  if (moduleName.startsWith("./node_modules/")) {
    const actualModuleName = moduleName.replace("./node_modules/", "");
    try {
      return context.resolveRequest(context, actualModuleName, platform);
    } catch (error) {
      // Si falla, continuar con el flujo normal
    }
  }

  // Dejar que Metro resuelva normalmente
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
