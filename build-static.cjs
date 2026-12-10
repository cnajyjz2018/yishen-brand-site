const { lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

// Publish only the pages and assets reviewed for the Global website.
const publicFiles = [
  'index.html',
  'furniture.html',
  'privacy.html',
  'styles.css',
  'app.js',
  'assets/furniture.css',
  'robots.txt',
  'sitemap.xml',
];

if (!lstatSync(join(__dirname, 'assets')).isDirectory()) {
  throw new Error('Expected a local assets directory');
}

const files = publicFiles.map((name) => {
  const source = join(__dirname, name);
  if (!lstatSync(source).isFile()) {
    throw new Error(`Expected a regular file at ${name}`);
  }
  return { name, contents: readFileSync(source) };
});

const outputDirectory = join(__dirname, 'dist');
const existingOutput = lstatSync(outputDirectory, { throwIfNoEntry: false });
if (existingOutput && !existingOutput.isDirectory()) {
  throw new Error('Expected dist to be a real directory');
}

rmSync(outputDirectory, { recursive: true, force: true });
mkdirSync(join(outputDirectory, 'assets'), { recursive: true });
for (const { name, contents } of files) {
  writeFileSync(join(outputDirectory, name), contents);
}
