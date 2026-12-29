import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { htmlPartials, renderBlockingModule } from './html-partials.js';

export default defineConfig({
  // Сайт живе в підкаталозі /lab-19-KT/: відносні адреси працюють з будь-якого каталогу
  base: './',
  plugins: [
    htmlPartials(resolve(import.meta.dirname, 'partials')),
    renderBlockingModule('details.html', 'details-module'),
  ],
  build: {
    rolldownOptions: {
      // без переліку Vite зібрав би лише index.html
      input: {
        main: 'index.html',
        details: 'details.html',
        about: 'about.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
      },
    },
  },
  test: {
    environment: 'jsdom',
    pool: 'vmThreads', // одне середовище jsdom на потік, а не на кожен файл
  },
});
