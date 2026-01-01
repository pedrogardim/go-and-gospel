#!/usr/bin/env node

/**
 * Fix for TARGET_IPHONE_SIMULATOR issue in expo-dev-menu
 * This script patches DevMenuViewController.swift to use Swift-compatible
 * targetEnvironment check instead of the deprecated TARGET_IPHONE_SIMULATOR macro
 */

const fs = require('fs');
const path = require('path');

function findFiles(dir, filename, maxDepth = 15, currentDepth = 0) {
  if (currentDepth > maxDepth) return [];
  
  const results = [];
  
  try {
    if (!fs.existsSync(dir)) return results;
    
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        // Always search in .pnpm directories deeply
        if (entry.name === '.pnpm' || dir.includes('.pnpm')) {
          results.push(...findFiles(fullPath, filename, maxDepth, currentDepth + 1));
        } else if (!entry.name.startsWith('.')) {
          // Search in other directories too
          results.push(...findFiles(fullPath, filename, maxDepth, currentDepth + 1));
        }
      } else if (entry.isFile() && entry.name === filename) {
        results.push(fullPath);
      }
    }
  } catch (error) {
    // Ignore permission errors
  }
  
  return results;
}

function fixExpoDevMenu() {
  const projectRoot = __dirname.replace(/\/scripts$/, '');
  const workspaceRoot = path.resolve(projectRoot, '../..');
  
  // Search for DevMenuViewController.swift in node_modules
  const searchDirs = [
    path.join(workspaceRoot, 'node_modules'),
    path.join(projectRoot, 'node_modules'),
  ];

  let found = false;
  
  for (const searchDir of searchDirs) {
    if (!fs.existsSync(searchDir)) continue;
    
    const files = findFiles(searchDir, 'DevMenuViewController.swift', 10);
    
    for (const filePath of files) {
      if (filePath.includes('expo-dev-menu')) {
        try {
          let content = fs.readFileSync(filePath, 'utf8');
          
          if (content.includes('TARGET_IPHONE_SIMULATOR > 0')) {
            // Replace the problematic line with Swift-compatible code
            const oldCode = /let isSimulator = TARGET_IPHONE_SIMULATOR > 0/g;
            const newCode = `#if targetEnvironment(simulator)
    let isSimulator = true
#else
    let isSimulator = false
#endif`;
            
            content = content.replace(oldCode, newCode);
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`✅ Fixed TARGET_IPHONE_SIMULATOR in: ${filePath}`);
            found = true;
          }
        } catch (error) {
          console.warn(`⚠️  Could not patch ${filePath}:`, error.message);
        }
      }
    }
  }
  
  if (!found) {
    console.log('⚠️  expo-dev-menu DevMenuViewController.swift not found. This is OK if expo-dev-menu is not installed.');
  }
}

if (require.main === module) {
  fixExpoDevMenu();
}

module.exports = { fixExpoDevMenu };

