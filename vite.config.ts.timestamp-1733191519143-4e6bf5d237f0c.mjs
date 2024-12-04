// vite.config.ts
import { defineConfig as defineViteConfig, mergeConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite/dist/node/index.js";
import { defineConfig as defineVitestConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vitest/dist/config.js";
import react from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/@vitejs/plugin-react-swc/index.mjs";
import path from "path";
import macrosPlugin from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite-plugin-babel-macros/dist/plugin.js";
import tsconfigPaths from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite-tsconfig-paths/dist/index.mjs";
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
  base: "/transcriptions",
  plugins: [
    react({ plugins: [["@swc/plugin-styled-components", {}]] }),
    tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized(),
    // module federation setup
    federation({
      name: "transcriptions",
      filename: "remoteEntry.js",
      exposes: {
        // Test Components
        "./HighlightSelection": "./src/components/customs/Transcription/HighlightSelection.tsx",
        "./App": "./src/App.tsx",
        // Providers (for testing)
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
        "react-joyride",
        "socket.io-client",
        "@radix-ui/react-icons",
        "@radix-ui/react-select",
        "zustand"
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGbG9ydmluXFxcXERvY3VtZW50c1xcXFx3b3JrXFxcXG1haW5cXFxcTUZFXFxcXG1mZV90cmFuc2NyaXB0aW9uc191aVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcRmxvcnZpblxcXFxEb2N1bWVudHNcXFxcd29ya1xcXFxtYWluXFxcXE1GRVxcXFxtZmVfdHJhbnNjcmlwdGlvbnNfdWlcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0Zsb3J2aW4vRG9jdW1lbnRzL3dvcmsvbWFpbi9NRkUvbWZlX3RyYW5zY3JpcHRpb25zX3VpL3ZpdGUuY29uZmlnLnRzXCI7Ly8vIDxyZWZlcmVuY2UgdHlwZXM9XCJ2aXRlc3RcIiAvPlxyXG5cclxuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIGFzIGRlZmluZVZpdGVDb25maWcsIG1lcmdlQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyBhcyBkZWZpbmVWaXRlc3RDb25maWcgfSBmcm9tICd2aXRlc3QvY29uZmlnJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgbWFjcm9zUGx1Z2luIGZyb20gJ3ZpdGUtcGx1Z2luLWJhYmVsLW1hY3Jvcyc7XHJcbmltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gJ3ZpdGUtdHNjb25maWctcGF0aHMnO1xyXG5pbXBvcnQgeyByZWFkRmlsZSwgd3JpdGVGaWxlIH0gZnJvbSAnZnMvcHJvbWlzZXMnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAndXJsJztcclxuaW1wb3J0IGZlZGVyYXRpb24gZnJvbSAnQG9yaWdpbmpzL3ZpdGUtcGx1Z2luLWZlZGVyYXRpb24nO1xyXG5pbXBvcnQgdHlwZSB7IFBsdWdpbk9wdGlvbiB9IGZyb20gJ3ZpdGUnO1xyXG5cclxuZnVuY3Rpb24gcmVhY3RWaXJ0dWFsaXplZCgpOiBQbHVnaW5PcHRpb24ge1xyXG4gIGNvbnN0IFdST05HX0NPREUgPSBgaW1wb3J0IHsgYnBmcnB0X3Byb3B0eXBlX1dpbmRvd1Njcm9sbGVyIH0gZnJvbSBcIi4uL1dpbmRvd1Njcm9sbGVyLmpzXCI7YDtcclxuXHJcbiAgcmV0dXJuIHtcclxuICAgIG5hbWU6ICdteTpyZWFjdC12aXJ0dWFsaXplZCcsXHJcbiAgICBhc3luYyBjb25maWdSZXNvbHZlZCgpIHtcclxuICAgICAgY29uc3QgcmVhY3RWaXJ0dWFsaXplZFBhdGggPSBwYXRoLmRpcm5hbWUoXHJcbiAgICAgICAgZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS5yZXNvbHZlKCdyZWFjdC12aXJ0dWFsaXplZCcpKSxcclxuICAgICAgKTtcclxuXHJcbiAgICAgIGNvbnN0IGJyb2tlbkZpbGVQYXRoID0gcGF0aC5qb2luKFxyXG4gICAgICAgIHJlYWN0VmlydHVhbGl6ZWRQYXRoLFxyXG4gICAgICAgICcuLicsIC8vIGJhY2sgdG8gZGlzdFxyXG4gICAgICAgICdlcycsXHJcbiAgICAgICAgJ1dpbmRvd1Njcm9sbGVyJyxcclxuICAgICAgICAndXRpbHMnLFxyXG4gICAgICAgICdvblNjcm9sbC5qcycsXHJcbiAgICAgICk7XHJcbiAgICAgIGNvbnN0IGJyb2tlbkNvZGUgPSBhd2FpdCByZWFkRmlsZShicm9rZW5GaWxlUGF0aCwgJ3V0Zi04Jyk7XHJcblxyXG4gICAgICBjb25zdCBmaXhlZENvZGUgPSBicm9rZW5Db2RlLnJlcGxhY2UoV1JPTkdfQ09ERSwgJycpO1xyXG4gICAgICBhd2FpdCB3cml0ZUZpbGUoYnJva2VuRmlsZVBhdGgsIGZpeGVkQ29kZSk7XHJcbiAgICB9LFxyXG4gIH07XHJcbn1cclxuXHJcbmNvbnN0IHZpdGVzdENvbmZpZyA9IGRlZmluZVZpdGVzdENvbmZpZyh7XHJcbiAgdGVzdDoge1xyXG4gICAgZ2xvYmFsczogdHJ1ZSxcclxuICAgIGVudmlyb25tZW50OiAnanNkb20nLFxyXG4gICAgc2V0dXBGaWxlczogJy4vc3JjL19fdGVzdHNfXy9zZXR1cC50cycsXHJcbiAgICBjb3ZlcmFnZToge1xyXG4gICAgICBwcm92aWRlcjogJ2lzdGFuYnVsJyxcclxuICAgICAgcmVwb3J0ZXI6IFsndGV4dCddLFxyXG4gICAgfSxcclxuICB9LFxyXG59KTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmNvbnN0IHZpdGVDb25maWcgPSBkZWZpbmVWaXRlQ29uZmlnKHtcclxuICBiYXNlOiAnL3RyYW5zY3JpcHRpb25zJyxcclxuICBwbHVnaW5zOiBbXHJcbiAgICByZWFjdCh7IHBsdWdpbnM6IFtbJ0Bzd2MvcGx1Z2luLXN0eWxlZC1jb21wb25lbnRzJywge31dXSB9KSxcclxuICAgIHRzY29uZmlnUGF0aHMoKSxcclxuICAgIG1hY3Jvc1BsdWdpbigpLFxyXG4gICAgcmVhY3RWaXJ0dWFsaXplZCgpLFxyXG5cclxuICAgIC8vIG1vZHVsZSBmZWRlcmF0aW9uIHNldHVwXHJcbiAgICBmZWRlcmF0aW9uKHtcclxuICAgICAgbmFtZTogJ3RyYW5zY3JpcHRpb25zJyxcclxuICAgICAgZmlsZW5hbWU6ICdyZW1vdGVFbnRyeS5qcycsXHJcbiAgICAgIGV4cG9zZXM6IHtcclxuICAgICAgICAvLyBUZXN0IENvbXBvbmVudHNcclxuICAgICAgICAnLi9IaWdobGlnaHRTZWxlY3Rpb24nOlxyXG4gICAgICAgICAgJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9UcmFuc2NyaXB0aW9uL0hpZ2hsaWdodFNlbGVjdGlvbi50c3gnLFxyXG4gICAgICAgICcuL0FwcCc6ICcuL3NyYy9BcHAudHN4JyxcclxuXHJcbiAgICAgICAgLy8gUHJvdmlkZXJzIChmb3IgdGVzdGluZylcclxuICAgICAgICAnLi9Qcm92aWRlcic6ICcuL3NyYy9Qcm92aWRlci50c3gnLFxyXG5cclxuICAgICAgICAvLyBUcmFuc2NyaXB0IENvbXBvbmVudHNcclxuICAgICAgICAnLi9UYWdzTW9kYWwnOiAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL1RyYW5zY3JpcHQvVGFnc01vZGFsLnRzeCcsXHJcbiAgICAgICAgJy4vVHJhbnNjcmlwdENoYXQnOlxyXG4gICAgICAgICAgJy4vc3JjL2NvbXBvbmVudHMvY3VzdG9tcy9UcmFuc2NyaXB0L1RyYW5zY3JpcHRDaGF0LnRzeCcsXHJcbiAgICAgICAgJy4vVHJhbnNjcmlwdE5vdGVzJzpcclxuICAgICAgICAgICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvVHJhbnNjcmlwdC9UcmFuc2NyaXB0Tm90ZXMudHN4JyxcclxuXHJcbiAgICAgICAgLy8gVHJhbnNsYXRlIENvbXBvbmVudHNcclxuICAgICAgICAnLi9MYW5ndWFnZURyb3Bkb3duJzpcclxuICAgICAgICAgICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvVHJhbnNsYXRlL0xhbmd1YWdlRHJvcGRvd24udHN4JyxcclxuICAgICAgICAnLi9MYW5ndWFnZURyb3Bkb3duQnV0dG9uJzpcclxuICAgICAgICAgICcuL3NyYy9jb21wb25lbnRzL2N1c3RvbXMvVHJhbnNsYXRlL0xhbmd1YWdlRHJvcGRvd25CdXR0b24udHN4JyxcclxuXHJcbiAgICAgICAgLy8gTWFrZVdpdGhBSSBDb21wb25lbnRzXHJcbiAgICAgICAgJy4vTWFrZVdpdGhBaURhc2hib2FyZCc6XHJcbiAgICAgICAgICAnLi9zcmMvY29tcG9uZW50cy9jdXN0b21zL01ha2VXaXRoQWkvTWFrZVdpdGhBaURhc2hib2FyZC50c3gnLFxyXG4gICAgICB9LFxyXG4gICAgICBzaGFyZWQ6IFtcclxuICAgICAgICAncmVhY3QnLFxyXG4gICAgICAgICdyZWFjdC1kb20nLFxyXG4gICAgICAgICdyZWFjdC1yb3V0ZXInLFxyXG4gICAgICAgICdyZWFjdC1yb3V0ZXItZG9tJyxcclxuICAgICAgICAncmVhY3QtcXVlcnknLFxyXG4gICAgICAgICdyZWFjdC1qb3lyaWRlJyxcclxuICAgICAgICAnc29ja2V0LmlvLWNsaWVudCcsXHJcbiAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1pY29ucycsXHJcbiAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1zZWxlY3QnLFxyXG4gICAgICAgICd6dXN0YW5kJyxcclxuICAgICAgXSxcclxuICAgIH0pLFxyXG4gIF0sXHJcbiAgcmVzb2x2ZToge1xyXG4gICAgYWxpYXM6IHtcclxuICAgICAgJ0AnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnLi9zcmMnKSxcclxuICAgIH0sXHJcbiAgfSxcclxuICBidWlsZDoge1xyXG4gICAgbW9kdWxlUHJlbG9hZDogZmFsc2UsXHJcbiAgICB0YXJnZXQ6ICdlc25leHQnLFxyXG4gICAgbWluaWZ5OiBmYWxzZSxcclxuICAgIGNzc0NvZGVTcGxpdDogZmFsc2UsXHJcbiAgfSxcclxufSk7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBtZXJnZUNvbmZpZyh2aXRlQ29uZmlnLCB2aXRlc3RDb25maWcpO1xyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBRUEsU0FBUyxnQkFBZ0Isa0JBQWtCLG1CQUFtQjtBQUM5RCxTQUFTLGdCQUFnQiwwQkFBMEI7QUFDbkQsT0FBTyxXQUFXO0FBQ2xCLE9BQU8sVUFBVTtBQUNqQixPQUFPLGtCQUFrQjtBQUN6QixPQUFPLG1CQUFtQjtBQUMxQixTQUFTLFVBQVUsaUJBQWlCO0FBQ3BDLFNBQVMscUJBQXFCO0FBQzlCLE9BQU8sZ0JBQWdCO0FBVnZCLElBQU0sbUNBQW1DO0FBYXpDLFNBQVMsbUJBQWlDO0FBQ3hDLFFBQU0sYUFBYTtBQUVuQixTQUFPO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixNQUFNLGlCQUFpQjtBQUNyQixZQUFNLHVCQUF1QixLQUFLO0FBQUEsUUFDaEMsY0FBYyxZQUFZLFFBQVEsbUJBQW1CLENBQUM7QUFBQSxNQUN4RDtBQUVBLFlBQU0saUJBQWlCLEtBQUs7QUFBQSxRQUMxQjtBQUFBLFFBQ0E7QUFBQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLE1BQU0sU0FBUyxnQkFBZ0IsT0FBTztBQUV6RCxZQUFNLFlBQVksV0FBVyxRQUFRLFlBQVksRUFBRTtBQUNuRCxZQUFNLFVBQVUsZ0JBQWdCLFNBQVM7QUFBQSxJQUMzQztBQUFBLEVBQ0Y7QUFDRjtBQUVBLElBQU0sZUFBZSxtQkFBbUI7QUFBQSxFQUN0QyxNQUFNO0FBQUEsSUFDSixTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUEsSUFDWixVQUFVO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixVQUFVLENBQUMsTUFBTTtBQUFBLElBQ25CO0FBQUEsRUFDRjtBQUNGLENBQUM7QUFHRCxJQUFNLGFBQWEsaUJBQWlCO0FBQUEsRUFDbEMsTUFBTTtBQUFBLEVBQ04sU0FBUztBQUFBLElBQ1AsTUFBTSxFQUFFLFNBQVMsQ0FBQyxDQUFDLGlDQUFpQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFBQSxJQUMxRCxjQUFjO0FBQUEsSUFDZCxhQUFhO0FBQUEsSUFDYixpQkFBaUI7QUFBQTtBQUFBLElBR2pCLFdBQVc7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQTtBQUFBLFFBRVAsd0JBQ0U7QUFBQSxRQUNGLFNBQVM7QUFBQTtBQUFBLFFBR1QsY0FBYztBQUFBO0FBQUEsUUFHZCxlQUFlO0FBQUEsUUFDZixvQkFDRTtBQUFBLFFBQ0YscUJBQ0U7QUFBQTtBQUFBLFFBR0Ysc0JBQ0U7QUFBQSxRQUNGLDRCQUNFO0FBQUE7QUFBQSxRQUdGLHlCQUNFO0FBQUEsTUFDSjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBQUEsRUFDSDtBQUFBLEVBQ0EsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLElBQ3RDO0FBQUEsRUFDRjtBQUFBLEVBQ0EsT0FBTztBQUFBLElBQ0wsZUFBZTtBQUFBLElBQ2YsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsY0FBYztBQUFBLEVBQ2hCO0FBQ0YsQ0FBQztBQUVELElBQU8sc0JBQVEsWUFBWSxZQUFZLFlBQVk7IiwKICAibmFtZXMiOiBbXQp9Cg==
