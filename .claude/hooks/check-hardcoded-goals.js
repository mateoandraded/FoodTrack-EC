#!/usr/bin/env node
// PostToolUse hook: warns (never blocks) if edits to meals/services.py or
// meals/views.py reintroduce the hardcoded macro-goal fallback that ISSUE-01
// removed. See CLAUDE.md "Current MVP Scope" for context.

const fs = require('fs');

let payload = '';
process.stdin.on('data', (chunk) => { payload += chunk; });
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(payload || '{}');
    const filePath = data?.tool_input?.file_path;

    if (!filePath || !/meals[\\/](services|views)\.py$/.test(filePath)) {
      process.exit(0);
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');

    const numberPattern = /\b(2000|75|250|70)\b/;
    for (let i = 0; i < lines.length; i++) {
      const window = lines.slice(i, i + 10).join('\n');
      const hasCalories = /2000/.test(window);
      const hasProtein = /\b75\b/.test(window);
      const hasCarbs = /\b250\b/.test(window);
      const hasFats = /\b70\b/.test(window);
      if (hasCalories && hasProtein && hasCarbs && hasFats) {
        console.log(
          `⚠️  [goals-hardcode-check] Posibles literales de metas hardcodeadas (2000/75/250/70) detectados en ${filePath} cerca de la línea ${i + 1}.\n` +
          `Según ISSUE-01, usa accounts.utils.get_user_goals(user) en vez de valores fijos.`
        );
        break;
      }
    }
  } catch (err) {
    // Never fail the hook on unexpected input/read errors.
  }
  process.exit(0);
});
