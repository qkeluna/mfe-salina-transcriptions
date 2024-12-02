/// <reference types="vitest" />

import { defineConfig as defineViteConfig, mergeConfig } from 'vite';
import { defineConfig as defineVitestConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import macrosPlugin from 'vite-plugin-babel-macros';
// import tsconfigPaths from 'vite-tsconfig-paths';
import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import federation from '@originjs/vite-plugin-federation';
import type { PluginOption } from 'vite';

function reactVirtualized(): PluginOption {
  const WRONG_CODE = `import { bpfrpt_proptype_WindowScroller } from "../WindowScroller.js";`;

  return {
    name: 'my:react-virtualized',
    async configResolved() {
      const reactVirtualizedPath = path.dirname(
        fileURLToPath(import.meta.resolve('react-virtualized')),
      );

      const brokenFilePath = path.join(
        reactVirtualizedPath,
        '..', // back to dist
        'es',
        'WindowScroller',
        'utils',
        'onScroll.js',
      );
      const brokenCode = await readFile(brokenFilePath, 'utf-8');

      const fixedCode = brokenCode.replace(WRONG_CODE, '');
      await writeFile(brokenFilePath, fixedCode);
    },
  };
}

const vitestConfig = defineVitestConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.ts',
    coverage: {
      provider: 'istanbul',
      reporter: ['text'],
    },
  },
});

// https://vitejs.dev/config/
const viteConfig = defineViteConfig({
  base: '/transcriptions',
  plugins: [
    react({ plugins: [['@swc/plugin-styled-components', {}]] }),
    // tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),

    // module federation setup
    federation({
      name: 'transcriptions',
      filename: 'remoteEntry.js',
      remotes: {
        chats: 'https://mfe-staging.salina.app/chats/assets/remoteEntry.js',
        notes: 'https://mfe-staging.salina.app/notes/assets/remoteEntry.js',
      },
      exposes: {
        // Transcript Components
        './TagsModal': './src/components/customs/Transcript/TagsModal.tsx',
        './TranscriptChat':
          './src/components/customs/Transcript/TranscriptChat.tsx',
        './TranscriptNotes':
          './src/components/customs/Transcript/TranscriptNotes.tsx',

        // Translate Components
        './LanguageDropdown':
          './src/components/customs/Translate/LanguageDropdown.tsx',
        './LanguageDropdownButton':
          './src/components/customs/Translate/LanguageDropdownButton.tsx',

        // MakeWithAI Components
        './MakeWithAiDashboard':
          './src/components/customs/MakeWithAi/MakeWithAiDashboard.tsx',
      },
      shared: [
        'react',
        'react-dom',
        'react-router',
        'react-router-dom',
        'react-query',
        'socket.io-client',
        'react-intersection-observer',
        'react-use-websocket',
        '@radix-ui/react-icons',
        'zustand',
        'axios',
      ],
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    modulePreload: false,
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  // server: {
  //   port: 3002,
  //   proxy: {
  //     '^/transcriptions/node_modules/(.*)': {
  //       // Updated proxy path
  //       target: 'http://localhost:3002',
  //       changeOrigin: true,
  //       rewrite: (newPath) =>
  //         newPath.replace(/^\/transcriptions\/node_modules/, '/node_modules'),
  //     },
  //   },
  // },
});

export default mergeConfig(viteConfig, vitestConfig);
