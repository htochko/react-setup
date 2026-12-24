// scripts/copy-404.mjs
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Copy SPA entry to 404.html for GitHub Pages and static servers
const distDir = resolve('dist');
copyFileSync(resolve(distDir, 'index.html'), resolve(distDir, '404.html'));