const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Agregar extensiones web
config.resolver.sourceExts.push("web.tsx", "web.ts", "web.jsx", "web.js");

// Configurar nodeModulesPaths para monorepo (buscar módulos en el root también)
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");
if (!config.resolver.nodeModulesPaths) {
  config.resolver.nodeModulesPaths = [];
}
config.resolver.nodeModulesPaths.push(path.resolve(workspaceRoot, "node_modules"));
config.resolver.nodeModulesPaths.push(path.resolve(projectRoot, "node_modules"));

// Resolver paquetes problemáticos
config.resolver.resolveRequest = (context, moduleName, platform) => {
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
