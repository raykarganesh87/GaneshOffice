import { readFileSync } from 'fs';
const pkg = JSON.parse(readFileSync('./package.json', 'utf8'));
export default {
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 3000 },
  define: {
    global: 'globalThis',
    __APP_VERSION__: JSON.stringify(pkg.version),
    __REPO__: JSON.stringify(process.env.GITHUB_REPOSITORY || 'YOUR_GITHUB_USERNAME/ganesh-office'),
  },
};
