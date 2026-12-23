import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const urlArg = args.find((arg) => !arg.startsWith('--'));

if (!urlArg) {
  console.error('使い方: node scripts/update-site-url.mjs <新しい公開URL> [--dry-run]');
  console.error('例:     node scripts/update-site-url.mjs https://example.com');
  console.error('例:     node scripts/update-site-url.mjs https://username.github.io/tcg-profit-lab --dry-run');
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(urlArg);
} catch {
  console.error(`エラー: 無効なURLです: ${urlArg}`);
  process.exit(1);
}

if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
  console.error('エラー: http:// または https:// で始まるURLを指定してください。');
  process.exit(1);
}

const newBaseUrl = urlArg.replace(/\/+$/, '');
const monetizationPath = path.join(rootDir, 'js', 'monetization.js');
const monetizationContent = fs.readFileSync(monetizationPath, 'utf8');
const currentMatch = monetizationContent.match(/siteUrl:\s*['"]([^'"]+)['"]/);

if (!currentMatch) {
  console.error('エラー: js/monetization.js から現在の siteUrl を検出できませんでした。');
  process.exit(1);
}

const oldBaseUrl = currentMatch[1].replace(/\/+$/, '');

if (oldBaseUrl === newBaseUrl) {
  console.log(`現在の公開URL（${oldBaseUrl}）と同一のため変更はありません。`);
  process.exit(0);
}

const htmlFiles = fs
  .readdirSync(rootDir)
  .filter((name) => name.endsWith('.html'))
  .map((name) => path.join(rootDir, name));

const targetFiles = [
  monetizationPath,
  ...htmlFiles,
  path.join(rootDir, 'robots.txt'),
  path.join(rootDir, 'sitemap.xml'),
];

console.log(`公開URL変更: ${oldBaseUrl} -> ${newBaseUrl}${dryRun ? ' (dry-run)' : ''}`);

// 404.html だけは、どの階層から開いても崩れないようにドメイン以下の絶対パスで書いている
const pathOf = (baseUrl) => `${new URL(`${baseUrl}/`).pathname}`;
const notFoundPath = path.join(rootDir, '404.html');

let changedCount = 0;
for (const filePath of targetFiles) {
  if (!fs.existsSync(filePath)) continue;
  const original = fs.readFileSync(filePath, 'utf8');
  const [from, to] =
    filePath === notFoundPath
      ? [`="${pathOf(oldBaseUrl)}`, `="${pathOf(newBaseUrl)}`]
      : [oldBaseUrl, newBaseUrl];
  if (!original.includes(from)) continue;

  const occurrences = original.split(from).length - 1;
  const updated = original.split(from).join(to);
  const relPath = path.relative(rootDir, filePath);

  if (!dryRun) {
    fs.writeFileSync(filePath, updated, 'utf8');
  }
  console.log(`  [${dryRun ? '予定' : '更新'}] ${relPath} (${occurrences}箇所)`);
  changedCount += 1;
}

console.log(`${dryRun ? '対象' : '更新完了'}: ${changedCount} ファイル`);
