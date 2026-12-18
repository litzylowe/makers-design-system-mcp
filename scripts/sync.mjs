// Copies a snapshot of the knowledge from the design system repo.
// The link is one way: the design system never depends on this repo.
import { cpSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = process.env.MAKERS_DS_PATH ?? join(root, '../makers-design-system');
if (!existsSync(join(source, 'dist/tokens.json'))) {
  console.error(`No dist/tokens.json in ${source}. Run npm run build there first.`);
  process.exit(1);
}
rmSync(join(root, 'knowledge'), { recursive: true, force: true });
mkdirSync(join(root, 'knowledge'), { recursive: true });
cpSync(join(source, 'dist/tokens.json'), join(root, 'knowledge/tokens.json'));
cpSync(join(source, 'docs'), join(root, 'knowledge/docs'), { recursive: true });
console.log('Knowledge synced from', source);
