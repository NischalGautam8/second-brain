import { createWriteStream, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import archiver from 'archiver';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(__dirname, '../artifacts');
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

const output = createWriteStream(resolve(outputDir, 'extension.zip'));
const archive = archiver('zip', {
  zlib: { level: 9 } // Sets the compression level.
});

output.on('close', function() {
  console.log(`Extension has been zipped to artifacts/extension.zip (${archive.pointer()} total bytes)`);
});

archive.on('error', function(err) {
  throw err;
});

archive.pipe(output);

// Append files from dist directory
const distPath = resolve(__dirname, '../dist');
if (!existsSync(distPath)) {
  console.error('Error: dist directory not found. Run npm run build first.');
  process.exit(1);
}

archive.directory(distPath, false);

archive.finalize();
