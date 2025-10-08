const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Agregar extensiones web
config.resolver.sourceExts.push("web.tsx", "web.ts", "web.jsx", "web.js");

// Resolver paquetes problemáticos
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Para iOS/Android, evitar cargar paquetes solo-web
  if (platform !== "web") {
    if (
      moduleName === "react-map-gl" ||
      moduleName === "mapbox-gl" ||
      moduleName.startsWith("react-map-gl/") ||
      moduleName.startsWith("@vis.gl/")
    ) {
      return {
        type: "empty",
      };
    }
  }

  // Para web, resolver subpaths de react-map-gl manualmente
  if (platform === "web") {
    if (moduleName === "react-map-gl/mapbox") {
      return {
        filePath: path.resolve(__dirname, "node_modules/react-map-gl/dist/mapbox.js"),
        type: "sourceFile",
      };
    }
    if (moduleName === "react-map-gl/maplibre") {
      return {
        filePath: path.resolve(__dirname, "node_modules/react-map-gl/dist/maplibre.js"),
        type: "sourceFile",
      };
    }
  }

  // Dejar que Metro resuelva normalmente
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
