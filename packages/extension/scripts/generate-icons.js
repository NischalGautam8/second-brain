import sharp from 'sharp';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const inputSvg = resolve(__dirname, '../public/icons/logo.svg');
const outputDir = resolve(__dirname, '../public/icons');

if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

const sizes = [16, 48, 128];

async function generateIcons() {
  console.log('Generating PNG icons from SVG...');
  
  for (const size of sizes) {
    const outputPath = resolve(outputDir, `icon${size}.png`);
    await sharp(inputSvg)
      .resize(size, size)
      .png()
      .toFile(outputPath);
    console.log(`✓ Created ${outputPath}`);
  }
  
  console.log('All icons generated successfully!');
}

generateIcons().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
