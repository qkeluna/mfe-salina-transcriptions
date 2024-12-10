// vite.config.ts
import { defineConfig as defineViteConfig, mergeConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite/dist/node/index.js";
import { defineConfig as defineVitestConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vitest/dist/config.js";
import react from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/@vitejs/plugin-react-swc/index.mjs";
import path from "path";
import macrosPlugin from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite-plugin-babel-macros/dist/plugin.js";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import federation from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/@originjs/vite-plugin-federation/dist/index.mjs";
var __vite_injected_original_dirname = "C:\\Users\\Florvin\\Documents\\work\\main\\MFE\\mfe_transcriptions_ui";
function reactVirtualized() {
  const WRONG_CODE = `import { bpfrpt_proptype_WindowScroller } from "../WindowScroller.js";`;
  return {
    name: "my:react-virtualized",
    async configResolved() {
      const reactVirtualizedPath = path.dirname(
        fileURLToPath(import.meta.resolve("react-virtualized"))
      );
      const brokenFilePath = path.join(
        reactVirtualizedPath,
        "..",
        // back to dist
        "es",
        "WindowScroller",
        "utils",
        "onScroll.js"
      );
      const brokenCode = await readFile(brokenFilePath, "utf-8");
      const fixedCode = brokenCode.replace(WRONG_CODE, "");
      await writeFile(brokenFilePath, fixedCode);
    }
  };
}
var vitestConfig = defineVitestConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/__tests__/setup.ts",
    coverage: {
      provider: "istanbul",
      reporter: ["text"]
    }
  }
});
var viteConfig = defineViteConfig({
  // base: '/transcriptions',
  plugins: [
    react({ plugins: [["@swc/plugin-styled-components", {}]] }),
    // tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),
    // module federation setup
    federation({
      name: "transcriptions",
      filename: "remoteEntry.js",
      remotes: {
        chats: "https://mfe-staging.salina.app/chats/assets/remoteEntry.js",
        notes: "https://mfe-staging.salina.app/notes/assets/remoteEntry.js"
      },
      exposes: {
        // Provider
        "./Provider": "./src/Provider.tsx",
        // Transcript Components
        "./TagsModal": "./src/components/customs/Transcript/TagsModal.tsx",
        "./TranscriptChat": "./src/components/customs/Transcript/TranscriptChat.tsx",
        "./TranscriptNotes": "./src/components/customs/Transcript/TranscriptNotes.tsx",
        // Translate Components
        "./LanguageDropdown": "./src/components/customs/Translate/LanguageDropdown.tsx",
        "./LanguageDropdownButton": "./src/components/customs/Translate/LanguageDropdownButton.tsx",
        // MakeWithAI Components
        "./MakeWithAiDashboard": "./src/components/customs/MakeWithAi/MakeWithAiDashboard.tsx"
      },
      shared: [
        "react",
        "react-dom",
        "react-router",
        "react-router-dom",
        "react-query",
        "socket.io-client",
        "react-intersection-observer",
        "react-use-websocket",
        "@radix-ui/react-icons",
        "@radix-ui/react-dropdown-menu",
        "zustand",
        "axios"
      ]
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__vite_injected_original_dirname, "./src")
    }
  },
  build: {
    modulePreload: false,
    target: "esnext",
    minify: false,
    cssCodeSplit: false
  }
});
var vite_config_default = mergeConfig(viteConfig, vitestConfig);
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGbG9ydmluXFxcXERvY3VtZW50c1xcXFx3b3JrXFxcXG1haW5cXFxcTUZFXFxcXG1mZV90cmFuc2NyaXB0aW9uc191aVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcRmxvcnZpblxcXFxEb2N1bWVudHNcXFxcd29ya1xcXFxtYWluXFxcXE1GRVxcXFxtZmVfdHJhbnNjcmlwdGlvbnNfdWlcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0Zsb3J2aW4vRG9jdW1lbnRzL3dvcmsvbWFpbi9NRkUvbWZlX3RyYW5zY3JpcHRpb25zX3VpL3ZpdGUuY29uZmlnLnRzXCI7Ly8vIDxyZWZlcmVuY2UgdHlwZXM9XCJ2aXRlc3RcIiAvPlxyXG5cclxuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIGFzIGRlZmluZVZpdGVDb25maWcsIG1lcmdlQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyBhcyBkZWZpbmVWaXRlc3RDb25maWcgfSBmcm9tICd2aXRlc3QvY29uZmlnJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgbWFjcm9zUGx1Z2luIGZyb20gJ3ZpdGUtcGx1Z2luLWJhYmVsLW1hY3Jvcyc7XHJcbi8vIGltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gJ3ZpdGUtdHNjb25maWctcGF0aHMnO1xyXG5pbXBvcnQgeyByZWFkRmlsZSwgd3JpdGVGaWxlIH0gZnJvbSAnZnMvcHJvbWlzZXMnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAndXJsJztcclxuaW1wb3J0IGZlZGVyYXRpb24gZnJvbSAnQG9yaWdpbmpzL3ZpdGUtcGx1Z2luLWZlZGVyYXRpb24nO1xyXG5pbXBvcnQgdHlwZSB7IFBsdWdpbk9wdGlvbiB9IGZyb20gJ3ZpdGUnO1xyXG5cclxuZnVuY3Rpb24gcmVhY3RWaXJ0dWFsaXplZCgpOiBQbHVnaW5PcHRpb24ge1xyXG4gIGNvbnN0IFdST05HX0NPREUgPSBgaW1wb3J0IHsgYnBmcnB0X3Byb3B0eXBlX1dpbmRvd1Njcm9sbGVyIH0gZnJvbSBcIi4uL1dpbmRvd1Njcm9sbGVyLmpzXCI7YDtcclxuXHJcbiAgcmV0dXJuIHtcclxuICAgIG5hbWU6ICdteTpyZWFjdC12aXJ0dWFsaXplZCcsXHJcbiAgICBhc3luYyBjb25maWdSZXNvbHZlZCgpIHtcclxuICAgICAgY29uc3QgcmVhY3RWaXJ0dWFsaXplZFBhdGggPSBwYXRoLmRpcm5hbWUoXHJcbiAgICAgICAgZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS5yZXNvbHZlKCdyZWFjdC12aXJ0dWFsaXplZCcpKSxcclxuICAgICAgKTtcclxuXHJcbiAgICAgIGNvbnN0IGJyb2tlbkZpbGVQYXRoID0gcGF0aC5qb2luKFxyXG4gICAgICAgIHJlYWN0VmlydHVhbGl6ZWRQYXRoLFxyXG4gICAgICAgICcuLicsIC8vIGJhY2sgdG8gZGlzdFxyXG4gICAgICAgICdlcycsXHJcbiAgICAgICAgJ1dpbmRvd1Njcm9sbGVyJyxcclxuICAgICAgICAndXRpbHMnLFxyXG4gICAgICAgICdvblNjcm9sbC5qcycsXHJcbiAgICAgICk7XHJcbiAgICAgIGNvbnN0IGJyb2tlbkNvZGUgPSBhd2FpdCByZWFkRmlsZShicm9rZW5GaWxlUGF0aCwgJ3V0Zi04Jyk7XHJcblxyXG4gICAgICBjb25zdCBmaXhlZENvZGUgPSBicm9rZW5Db2RlLnJlcGxhY2UoV1JPTkdfQ09ERSwgJycpO1xyXG4gICAgICBhd2FpdCB3cml0ZUZpbGUoYnJva2VuRmlsZVBhdGgsIGZpeGVkQ29kZSk7XHJcbiAgICB9LFxyXG4gIH07XHJcbn1cclxuXHJcbmNvbnN0IHZpdGVzdENvbmZpZyA9IGRlZmluZVZpdGVzdENvbmZpZyh7XHJcbiAgdGVzdDoge1xyXG4gICAgZ2xvYmFsczogdHJ1ZSxcclxuICAgIGVudmlyb25tZW50OiAnanNkb20nLFxyXG4gICAgc2V0dXBGaWxlczogJy4vc3JjL19fdGVzdHNfXy9zZXR1cC50cycsXHJcbiAgICBjb3ZlcmFnZToge1xyXG4gICAgICBwcm92aWRlcjogJ2lzdGFuYnVsJyxcclxuICAgICAgcmVwb3J0ZXI6IFsndGV4dCddLFxyXG4gICAgfSxcclxuICB9LFxyXG59KTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmNvbnN0IHZpdGVDb25maWcgPSBkZWZpbmVWaXRlQ29uZmlnKHtcclxuICAvLyBiYXNlOiAnL3RyYW5zY3JpcHRpb25zJyxcclxuICBwbHVnaW5zOiBbXHJcbiAgICByZWFjdCh7IHBsdWdpbnM6IFtbJ0Bzd2MvcGx1Z2luLXN0eWxlZC1jb21wb25lbnRzJywge31dXSB9KSxcclxuICAgIC8vIHRzY29uZmlnUGF0aHMoKSxcclxuICAgIG1hY3Jvc1BsdWdpbigpLFxyXG4gICAgcmVhY3RWaXJ0dWFsaXplZCgpLFxyXG5cclxuICAgIC8vIG1vZHVsZSBmZWRlcmF0aW9uIHNldHVwXHJcbiAgICBmZWRlcmF0aW9uKHtcclxuICAgICAgbmFtZTogJ3RyYW5zY3JpcHRpb25zJyxcclxuICAgICAgZmlsZW5hbWU6ICdyZW1vdGVFbnRyeS5qcycsXHJcbiAgICAgIHJlbW90ZXM6IHtcclxuICAgICAgICBjaGF0czogJ2h0dHBzOi8vbWZlLXN0YWdpbmcuc2FsaW5hLmFwcC9jaGF0cy9hc3NldHMvcmVtb3RlRW50cnkuanMnLFxyXG4gICAgICAgIG5vdGVzOiAnaHR0cHM6Ly9tZmUtc3RhZ2luZy5zYWxpbmEuYXBwL25vdGVzL2Fzc2V0cy9yZW1vdGVFbnRyeS5qcycsXHJcbiAgICAgIH0sXHJcbiAgICAgIGV4cG9zZXM6IHtcclxuICAgICAgICAvLyBQcm92aWRlclxyXG4gICAgICAgICcuL1Byb3ZpZGVyJzogJy4vc3JjL1Byb3ZpZGVyLnRzeCcsXHJcblxyXG4gICAgICAgIC8vIFRyYW5zY3JpcHQgQ29tcG9uZW50c1xyXG4gICAgICAgICcuL1RhZ3NNb2RhbCc6ICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvVHJhbnNjcmlwdC9UYWdzTW9kYWwudHN4JyxcclxuICAgICAgICAnLi9UcmFuc2NyaXB0Q2hhdCc6XHJcbiAgICAgICAgICAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL1RyYW5zY3JpcHQvVHJhbnNjcmlwdENoYXQudHN4JyxcclxuICAgICAgICAnLi9UcmFuc2NyaXB0Tm90ZXMnOlxyXG4gICAgICAgICAgJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9UcmFuc2NyaXB0L1RyYW5zY3JpcHROb3Rlcy50c3gnLFxyXG5cclxuICAgICAgICAvLyBUcmFuc2xhdGUgQ29tcG9uZW50c1xyXG4gICAgICAgICcuL0xhbmd1YWdlRHJvcGRvd24nOlxyXG4gICAgICAgICAgJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9UcmFuc2xhdGUvTGFuZ3VhZ2VEcm9wZG93bi50c3gnLFxyXG4gICAgICAgICcuL0xhbmd1YWdlRHJvcGRvd25CdXR0b24nOlxyXG4gICAgICAgICAgJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9UcmFuc2xhdGUvTGFuZ3VhZ2VEcm9wZG93bkJ1dHRvbi50c3gnLFxyXG5cclxuICAgICAgICAvLyBNYWtlV2l0aEFJIENvbXBvbmVudHNcclxuICAgICAgICAnLi9NYWtlV2l0aEFpRGFzaGJvYXJkJzpcclxuICAgICAgICAgICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvTWFrZVdpdGhBaS9NYWtlV2l0aEFpRGFzaGJvYXJkLnRzeCcsXHJcbiAgICAgIH0sXHJcbiAgICAgIHNoYXJlZDogW1xyXG4gICAgICAgICdyZWFjdCcsXHJcbiAgICAgICAgJ3JlYWN0LWRvbScsXHJcbiAgICAgICAgJ3JlYWN0LXJvdXRlcicsXHJcbiAgICAgICAgJ3JlYWN0LXJvdXRlci1kb20nLFxyXG4gICAgICAgICdyZWFjdC1xdWVyeScsXHJcbiAgICAgICAgJ3NvY2tldC5pby1jbGllbnQnLFxyXG4gICAgICAgICdyZWFjdC1pbnRlcnNlY3Rpb24tb2JzZXJ2ZXInLFxyXG4gICAgICAgICdyZWFjdC11c2Utd2Vic29ja2V0JyxcclxuICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWljb25zJyxcclxuICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWRyb3Bkb3duLW1lbnUnLFxyXG4gICAgICAgICd6dXN0YW5kJyxcclxuICAgICAgICAnYXhpb3MnLFxyXG4gICAgICBdLFxyXG4gICAgfSksXHJcbiAgXSxcclxuICByZXNvbHZlOiB7XHJcbiAgICBhbGlhczoge1xyXG4gICAgICAnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYycpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIGJ1aWxkOiB7XHJcbiAgICBtb2R1bGVQcmVsb2FkOiBmYWxzZSxcclxuICAgIHRhcmdldDogJ2VzbmV4dCcsXHJcbiAgICBtaW5pZnk6IGZhbHNlLFxyXG4gICAgY3NzQ29kZVNwbGl0OiBmYWxzZSxcclxuICB9LFxyXG59KTtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IG1lcmdlQ29uZmlnKHZpdGVDb25maWcsIHZpdGVzdENvbmZpZyk7XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFFQSxTQUFTLGdCQUFnQixrQkFBa0IsbUJBQW1CO0FBQzlELFNBQVMsZ0JBQWdCLDBCQUEwQjtBQUNuRCxPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBQ2pCLE9BQU8sa0JBQWtCO0FBRXpCLFNBQVMsVUFBVSxpQkFBaUI7QUFDcEMsU0FBUyxxQkFBcUI7QUFDOUIsT0FBTyxnQkFBZ0I7QUFWdkIsSUFBTSxtQ0FBbUM7QUFhekMsU0FBUyxtQkFBaUM7QUFDeEMsUUFBTSxhQUFhO0FBRW5CLFNBQU87QUFBQSxJQUNMLE1BQU07QUFBQSxJQUNOLE1BQU0saUJBQWlCO0FBQ3JCLFlBQU0sdUJBQXVCLEtBQUs7QUFBQSxRQUNoQyxjQUFjLFlBQVksUUFBUSxtQkFBbUIsQ0FBQztBQUFBLE1BQ3hEO0FBRUEsWUFBTSxpQkFBaUIsS0FBSztBQUFBLFFBQzFCO0FBQUEsUUFDQTtBQUFBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsTUFBTSxTQUFTLGdCQUFnQixPQUFPO0FBRXpELFlBQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxFQUFFO0FBQ25ELFlBQU0sVUFBVSxnQkFBZ0IsU0FBUztBQUFBLElBQzNDO0FBQUEsRUFDRjtBQUNGO0FBRUEsSUFBTSxlQUFlLG1CQUFtQjtBQUFBLEVBQ3RDLE1BQU07QUFBQSxJQUNKLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLFlBQVk7QUFBQSxJQUNaLFVBQVU7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFVBQVUsQ0FBQyxNQUFNO0FBQUEsSUFDbkI7QUFBQSxFQUNGO0FBQ0YsQ0FBQztBQUdELElBQU0sYUFBYSxpQkFBaUI7QUFBQTtBQUFBLEVBRWxDLFNBQVM7QUFBQSxJQUNQLE1BQU0sRUFBRSxTQUFTLENBQUMsQ0FBQyxpQ0FBaUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO0FBQUE7QUFBQSxJQUUxRCxhQUFhO0FBQUEsSUFDYixpQkFBaUI7QUFBQTtBQUFBLElBR2pCLFdBQVc7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTO0FBQUE7QUFBQSxRQUVQLGNBQWM7QUFBQTtBQUFBLFFBR2QsZUFBZTtBQUFBLFFBQ2Ysb0JBQ0U7QUFBQSxRQUNGLHFCQUNFO0FBQUE7QUFBQSxRQUdGLHNCQUNFO0FBQUEsUUFDRiw0QkFDRTtBQUFBO0FBQUEsUUFHRix5QkFDRTtBQUFBLE1BQ0o7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBQUEsRUFDSDtBQUFBLEVBQ0EsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLElBQ3RDO0FBQUEsRUFDRjtBQUFBLEVBQ0EsT0FBTztBQUFBLElBQ0wsZUFBZTtBQUFBLElBQ2YsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsY0FBYztBQUFBLEVBQ2hCO0FBQ0YsQ0FBQztBQUVELElBQU8sc0JBQVEsWUFBWSxZQUFZLFlBQVk7IiwKICAibmFtZXMiOiBbXQp9Cg==
