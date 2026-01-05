#!/usr/bin/env tsx
/**
 * POC Script: Analyze Missing Unit Tests
 * 
 * This script analyzes the codebase to identify functions that are missing unit tests.
 * It compares exported functions in utility files with test files to detect gaps.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FunctionInfo {
  name: string;
  file: string;
  line?: number;
}

interface MissingTestResult {
  file: string;
  exportedFunctions: FunctionInfo[];
  testedFunctions: string[];
  missingFunctions: FunctionInfo[];
}

/**
 * Extract exported functions from a TypeScript file
 */
function extractExportedFunctions(filePath: string): FunctionInfo[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const functions: FunctionInfo[] = [];
  
  // Match exported function declarations
  const functionRegex = /export\s+(?:async\s+)?function\s+(\w+)/g;
  let match;
  let lineNumber = 1;
  
  const lines = content.split('\n');
  
  while ((match = functionRegex.exec(content)) !== null) {
    const functionName = match[1];
    // Find line number
    const beforeMatch = content.substring(0, match.index);
    lineNumber = beforeMatch.split('\n').length;
    
    functions.push({
      name: functionName,
      file: path.basename(filePath),
      line: lineNumber,
    });
  }
  
  return functions;
}

/**
 * Extract tested function names from a test file
 */
function extractTestedFunctions(testFilePath: string): string[] {
  if (!fs.existsSync(testFilePath)) {
    return [];
  }
  
  const content = fs.readFileSync(testFilePath, 'utf-8');
  const testedFunctions: string[] = [];
  
  // Find the import statement from the utility file
  const importBlockRegex = /import\s*\{([^}]+)\}\s*from\s*['"]\.\.\/[\w]+['"]/s;
  const importMatch = content.match(importBlockRegex);
  
  if (importMatch) {
    const importBlock = importMatch[1];
    // Split by commas and newlines, handle multi-line imports
    const imports = importBlock
      .split(/[,\n]/)
      .map(imp => {
        // Remove comments
        imp = imp.replace(/\/\/.*$/, '').trim();
        // Extract function name (handle cases like "functionName as alias")
        const nameMatch = imp.match(/^(\w+)/);
        return nameMatch ? nameMatch[1] : null;
      })
      .filter((name): name is string => 
        name !== null && 
        name.length > 0 && 
        !['Intentionally', 'NOT', 'importing'].includes(name)
      );
    
    testedFunctions.push(...imports);
  }
  
  return [...new Set(testedFunctions)]; // Remove duplicates
}

/**
 * Analyze a utility file and its corresponding test file
 */
function analyzeFile(utilsDir: string, testsDir: string, fileName: string): MissingTestResult | null {
  const utilFilePath = path.join(utilsDir, fileName);
  const testFileName = fileName.replace('.ts', '.test.ts');
  const testFilePath = path.join(testsDir, testFileName);
  
  if (!fs.existsSync(utilFilePath)) {
    return null;
  }
  
  const exportedFunctions = extractExportedFunctions(utilFilePath);
  const testedFunctions = extractTestedFunctions(testFilePath);
  
  const missingFunctions = exportedFunctions.filter(
    func => !testedFunctions.includes(func.name)
  );
  
  return {
    file: fileName,
    exportedFunctions,
    testedFunctions,
    missingFunctions,
  };
}

/**
 * Main analysis function
 */
function analyzeMissingTests(): void {
  const utilsDir = path.join(__dirname, '../src/utils');
  const testsDir = path.join(utilsDir, '__tests__');
  
  console.log('🔍 Analyzing Missing Unit Tests...\n');
  console.log('=' .repeat(60));
  
  const results: MissingTestResult[] = [];
  const utilFiles = fs.readdirSync(utilsDir).filter(
    file => file.endsWith('.ts') && !file.includes('__tests__')
  );
  
  for (const file of utilFiles) {
    const result = analyzeFile(utilsDir, testsDir, file);
    if (result) {
      results.push(result);
    }
  }
  
  // Display results
  let totalExported = 0;
  let totalTested = 0;
  let totalMissing = 0;
  
  for (const result of results) {
    totalExported += result.exportedFunctions.length;
    totalTested += result.testedFunctions.length;
    totalMissing += result.missingFunctions.length;
    
    console.log(`\n📄 ${result.file}`);
    console.log(`   Exported Functions: ${result.exportedFunctions.length}`);
    console.log(`   Tested Functions: ${result.testedFunctions.length}`);
    console.log(`   Missing Tests: ${result.missingFunctions.length}`);
    
    if (result.missingFunctions.length > 0) {
      console.log(`\n   ❌ Missing Tests:`);
      result.missingFunctions.forEach(func => {
        console.log(`      - ${func.name}${func.line ? ` (line ${func.line})` : ''}`);
      });
    } else {
      console.log(`   ✅ All functions have tests!`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Summary:');
  console.log(`   Total Exported Functions: ${totalExported}`);
  console.log(`   Functions with Tests: ${totalTested}`);
  console.log(`   Functions Missing Tests: ${totalMissing}`);
  console.log(`   Coverage: ${((totalTested / totalExported) * 100).toFixed(1)}%`);
  
  // Generate JSON output for programmatic use
  const output = {
    timestamp: new Date().toISOString(),
    summary: {
      totalExported,
      totalTested,
      totalMissing,
      coverage: ((totalTested / totalExported) * 100).toFixed(1) + '%',
    },
    details: results.map(r => ({
      file: r.file,
      exportedFunctions: r.exportedFunctions.map(f => f.name),
      testedFunctions: r.testedFunctions,
      missingFunctions: r.missingFunctions.map(f => ({
        name: f.name,
        line: f.line,
      })),
    })),
  };
  
  const outputPath = path.join(__dirname, '../missing-tests-analysis.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`\n💾 Detailed analysis saved to: missing-tests-analysis.json`);
}

// Run the analysis
analyzeMissingTests();

