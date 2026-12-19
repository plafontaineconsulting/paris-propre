import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const files = [
  'index.html', 'app-ui.css', 'manifest.webmanifest', 'sw.js',
  'icon-192.png', 'icon-512.png', 'ui/plan-p2.png',
  'crews.js', 'finance.js', 'fleet-budget.js', 'landmarks.js',
  'sectors.js', 'service-mail.js', 'traffic.js',
  'data/convention.js', 'data/brassens.js',
  'data/paris-network.js', 'data/paris-buildings.js', 'data/README.md'
];

async function checkDirectory(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    if (entry.isDirectory() && files.some(file => file.startsWith(relative + '/'))) {
      await checkDirectory(join(directory, entry.name), relative + '/');
    } else if (!entry.isFile() || !files.includes(relative)) {
      throw new Error('Élément inattendu dans dist : ' + relative);
    }
  }
}

const rootEntries = await readdir(root, { withFileTypes: true });
const existing = rootEntries.find(entry => entry.name === 'dist');
if (existing && !existing.isDirectory()) throw new Error('dist doit être un dossier du projet.');
await mkdir(output, { recursive: true });
await checkDirectory(output);

for (const file of files) {
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(root, file), target);
}
console.log(files.length + ' fichiers préparés dans dist.');
