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
      moduleName.startsWith("@vis.gl/") ||
      moduleName === "@googlemaps/react-wrapper" ||
      moduleName === "@googlemaps/js-api-loader"
    ) {
      return {
        type: "empty",
      };
    }
  }

  // Dejar que Metro resuelva normalmente
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
