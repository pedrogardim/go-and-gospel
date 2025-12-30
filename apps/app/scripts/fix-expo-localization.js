#!/usr/bin/env node

/**
 * Script para arreglar el error de compilación en expo-localization
 * Agrega el caso @unknown default al switch en LocalizationModule.swift
 */

const fs = require("fs");
const path = require("path");

function findExpoLocalizationFiles(rootDir, fileList = [], depth = 0) {
  // Limitar la profundidad de búsqueda para evitar problemas
  if (depth > 5) {
    return fileList;
  }

  try {
    const entries = fs.readdirSync(rootDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(rootDir, entry.name);

      if (entry.isDirectory()) {
        // Buscar en directorios que contengan "expo-localization"
        if (entry.name.includes("expo-localization")) {
          const swiftFile = path.join(fullPath, "ios", "LocalizationModule.swift");
          if (fs.existsSync(swiftFile)) {
            fileList.push(swiftFile);
          }
          // También buscar dentro del directorio expo-localization
          try {
            const subEntries = fs.readdirSync(fullPath, { withFileTypes: true });
            for (const subEntry of subEntries) {
              if (subEntry.isDirectory() && subEntry.name === "ios") {
                const swiftFile2 = path.join(fullPath, "ios", "LocalizationModule.swift");
                if (fs.existsSync(swiftFile2) && !fileList.includes(swiftFile2)) {
                  fileList.push(swiftFile2);
                }
              }
            }
          } catch (err) {
            // Ignorar errores
          }
        }
        // Continuar buscando recursivamente en .pnpm
        if (entry.name.startsWith("expo-localization@") || rootDir.includes(".pnpm")) {
          try {
            findExpoLocalizationFiles(fullPath, fileList, depth + 1);
          } catch (err) {
            // Ignorar errores de permisos
          }
        }
      }
    }
  } catch (err) {
    // Ignorar errores de lectura
  }

  return fileList;
}

function fixFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return false;
  }

  let content = fs.readFileSync(filePath, "utf8");

  // Verificar si ya tiene el caso @unknown default
  if (content.includes("@unknown default:")) {
    console.log(`✓ El archivo ya está arreglado: ${filePath}`);
    return true;
  }

  // Buscar el último case antes del cierre del switch
  // Patrón: case .iso8601: seguido de return "iso8601" y luego el cierre }
  const pattern = /(\s+case \.iso8601:\s+return "iso8601"\s+)(\})/;

  if (pattern.test(content)) {
    const replacement = `$1    @unknown default:
      // Handle any new calendar identifiers added in future iOS versions
      return "gregory"
$2`;
    content = content.replace(pattern, replacement);

    fs.writeFileSync(filePath, content, "utf8");
    console.log(`✓ Archivo arreglado exitosamente: ${filePath}`);
    return true;
  } else {
    console.error(`✗ No se pudo encontrar el patrón del switch en: ${filePath}`);
    return false;
  }
}

// Buscar archivos en diferentes ubicaciones posibles
const searchRoots = [
  path.join(__dirname, "../../"),
  path.join(__dirname, "../../../"),
  path.join(__dirname, "../../../../"),
];

let fixed = false;

for (const root of searchRoots) {
  if (fs.existsSync(root)) {
    const nodeModulesPath = path.join(root, "node_modules");
    if (fs.existsSync(nodeModulesPath)) {
      // Buscar específicamente en .pnpm para pnpm
      const pnpmPath = path.join(nodeModulesPath, ".pnpm");
      if (fs.existsSync(pnpmPath)) {
        const files = findExpoLocalizationFiles(pnpmPath);
        for (const file of files) {
          if (fixFile(file)) {
            fixed = true;
          }
        }
      }

      // También buscar en node_modules directo (para npm/yarn)
      const directPath = path.join(
        nodeModulesPath,
        "expo-localization",
        "ios",
        "LocalizationModule.swift"
      );
      if (fixFile(directPath)) {
        fixed = true;
      }
    }
  }
}

if (!fixed) {
  console.warn("⚠ No se pudo encontrar el archivo LocalizationModule.swift");
  console.warn("  Esto es normal si expo-localization aún no está instalado.");
  process.exit(0); // No fallar si el archivo no existe
}

console.log("✓ Script de post-install completado");
