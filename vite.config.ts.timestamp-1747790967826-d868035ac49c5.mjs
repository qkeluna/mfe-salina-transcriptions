// vite.config.ts
import { defineConfig as defineViteConfig, mergeConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite/dist/node/index.js";
import { defineConfig as defineVitestConfig } from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vitest/dist/config.js";
import react from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/@vitejs/plugin-react-swc/index.mjs";
import path from "path";
import macrosPlugin from "file:///C:/Users/Florvin/Documents/work/main/MFE/mfe_transcriptions_ui/node_modules/vite-plugin-babel-macros/dist/plugin.js";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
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
    // tsconfigPaths(),
    macrosPlugin(),
    reactVirtualized()
    // module federation setup
    // federation({
    //   name: 'transcriptions',
    //   filename: 'remoteEntry.js',
    //   remotes: {
    //     chats: 'https://mfe-staging.salina.app/chats/assets/remoteEntry.js',
    //     // chats: 'http://localhost:3001/chats/assets/remoteEntry.js',
    //   },
    //   shared: [
    //     'react',
    //     'react-dom',
    //     'react-router',
    //     'react-router-dom',
    //     'react-query',
    //     'socket.io-client',
    //     'react-use-websocket',
    //     'zustand',
    //     'axios',
    //   ],
    // }),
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
  },
  optimizeDeps: {
    exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"]
  },
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp"
    }
  }
});
var vite_config_default = mergeConfig(viteConfig, vitestConfig);
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGbG9ydmluXFxcXERvY3VtZW50c1xcXFx3b3JrXFxcXG1haW5cXFxcTUZFXFxcXG1mZV90cmFuc2NyaXB0aW9uc191aVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcRmxvcnZpblxcXFxEb2N1bWVudHNcXFxcd29ya1xcXFxtYWluXFxcXE1GRVxcXFxtZmVfdHJhbnNjcmlwdGlvbnNfdWlcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0Zsb3J2aW4vRG9jdW1lbnRzL3dvcmsvbWFpbi9NRkUvbWZlX3RyYW5zY3JpcHRpb25zX3VpL3ZpdGUuY29uZmlnLnRzXCI7Ly8vIDxyZWZlcmVuY2UgdHlwZXM9XCJ2aXRlc3RcIiAvPlxyXG5cclxuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIGFzIGRlZmluZVZpdGVDb25maWcsIG1lcmdlQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyBhcyBkZWZpbmVWaXRlc3RDb25maWcgfSBmcm9tICd2aXRlc3QvY29uZmlnJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0LXN3Yyc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgbWFjcm9zUGx1Z2luIGZyb20gJ3ZpdGUtcGx1Z2luLWJhYmVsLW1hY3Jvcyc7XHJcbi8vIGltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gJ3ZpdGUtdHNjb25maWctcGF0aHMnO1xyXG5pbXBvcnQgeyByZWFkRmlsZSwgd3JpdGVGaWxlIH0gZnJvbSAnZnMvcHJvbWlzZXMnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAndXJsJztcclxuLy8gaW1wb3J0IGZlZGVyYXRpb24gZnJvbSAnQG9yaWdpbmpzL3ZpdGUtcGx1Z2luLWZlZGVyYXRpb24nO1xyXG5pbXBvcnQgdHlwZSB7IFBsdWdpbk9wdGlvbiB9IGZyb20gJ3ZpdGUnO1xyXG5cclxuZnVuY3Rpb24gcmVhY3RWaXJ0dWFsaXplZCgpOiBQbHVnaW5PcHRpb24ge1xyXG4gIGNvbnN0IFdST05HX0NPREUgPSBgaW1wb3J0IHsgYnBmcnB0X3Byb3B0eXBlX1dpbmRvd1Njcm9sbGVyIH0gZnJvbSBcIi4uL1dpbmRvd1Njcm9sbGVyLmpzXCI7YDtcclxuXHJcbiAgcmV0dXJuIHtcclxuICAgIG5hbWU6ICdteTpyZWFjdC12aXJ0dWFsaXplZCcsXHJcbiAgICBhc3luYyBjb25maWdSZXNvbHZlZCgpIHtcclxuICAgICAgY29uc3QgcmVhY3RWaXJ0dWFsaXplZFBhdGggPSBwYXRoLmRpcm5hbWUoXHJcbiAgICAgICAgZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS5yZXNvbHZlKCdyZWFjdC12aXJ0dWFsaXplZCcpKSxcclxuICAgICAgKTtcclxuXHJcbiAgICAgIGNvbnN0IGJyb2tlbkZpbGVQYXRoID0gcGF0aC5qb2luKFxyXG4gICAgICAgIHJlYWN0VmlydHVhbGl6ZWRQYXRoLFxyXG4gICAgICAgICcuLicsIC8vIGJhY2sgdG8gZGlzdFxyXG4gICAgICAgICdlcycsXHJcbiAgICAgICAgJ1dpbmRvd1Njcm9sbGVyJyxcclxuICAgICAgICAndXRpbHMnLFxyXG4gICAgICAgICdvblNjcm9sbC5qcycsXHJcbiAgICAgICk7XHJcbiAgICAgIGNvbnN0IGJyb2tlbkNvZGUgPSBhd2FpdCByZWFkRmlsZShicm9rZW5GaWxlUGF0aCwgJ3V0Zi04Jyk7XHJcblxyXG4gICAgICBjb25zdCBmaXhlZENvZGUgPSBicm9rZW5Db2RlLnJlcGxhY2UoV1JPTkdfQ09ERSwgJycpO1xyXG4gICAgICBhd2FpdCB3cml0ZUZpbGUoYnJva2VuRmlsZVBhdGgsIGZpeGVkQ29kZSk7XHJcbiAgICB9LFxyXG4gIH07XHJcbn1cclxuXHJcbmNvbnN0IHZpdGVzdENvbmZpZyA9IGRlZmluZVZpdGVzdENvbmZpZyh7XHJcbiAgdGVzdDoge1xyXG4gICAgZ2xvYmFsczogdHJ1ZSxcclxuICAgIGVudmlyb25tZW50OiAnanNkb20nLFxyXG4gICAgc2V0dXBGaWxlczogJy4vc3JjL19fdGVzdHNfXy9zZXR1cC50cycsXHJcbiAgICBjb3ZlcmFnZToge1xyXG4gICAgICBwcm92aWRlcjogJ2lzdGFuYnVsJyxcclxuICAgICAgcmVwb3J0ZXI6IFsndGV4dCddLFxyXG4gICAgfSxcclxuICB9LFxyXG59KTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmNvbnN0IHZpdGVDb25maWcgPSBkZWZpbmVWaXRlQ29uZmlnKHtcclxuICBiYXNlOiAnL3RyYW5zY3JpcHRpb25zJyxcclxuICBwbHVnaW5zOiBbXHJcbiAgICByZWFjdCh7IHBsdWdpbnM6IFtbJ0Bzd2MvcGx1Z2luLXN0eWxlZC1jb21wb25lbnRzJywge31dXSB9KSxcclxuICAgIC8vIHRzY29uZmlnUGF0aHMoKSxcclxuICAgIG1hY3Jvc1BsdWdpbigpLFxyXG4gICAgcmVhY3RWaXJ0dWFsaXplZCgpLFxyXG5cclxuICAgIC8vIG1vZHVsZSBmZWRlcmF0aW9uIHNldHVwXHJcbiAgICAvLyBmZWRlcmF0aW9uKHtcclxuICAgIC8vICAgbmFtZTogJ3RyYW5zY3JpcHRpb25zJyxcclxuICAgIC8vICAgZmlsZW5hbWU6ICdyZW1vdGVFbnRyeS5qcycsXHJcbiAgICAvLyAgIHJlbW90ZXM6IHtcclxuICAgIC8vICAgICBjaGF0czogJ2h0dHBzOi8vbWZlLXN0YWdpbmcuc2FsaW5hLmFwcC9jaGF0cy9hc3NldHMvcmVtb3RlRW50cnkuanMnLFxyXG4gICAgLy8gICAgIC8vIGNoYXRzOiAnaHR0cDovL2xvY2FsaG9zdDozMDAxL2NoYXRzL2Fzc2V0cy9yZW1vdGVFbnRyeS5qcycsXHJcbiAgICAvLyAgIH0sXHJcbiAgICAvLyAgIHNoYXJlZDogW1xyXG4gICAgLy8gICAgICdyZWFjdCcsXHJcbiAgICAvLyAgICAgJ3JlYWN0LWRvbScsXHJcbiAgICAvLyAgICAgJ3JlYWN0LXJvdXRlcicsXHJcbiAgICAvLyAgICAgJ3JlYWN0LXJvdXRlci1kb20nLFxyXG4gICAgLy8gICAgICdyZWFjdC1xdWVyeScsXHJcbiAgICAvLyAgICAgJ3NvY2tldC5pby1jbGllbnQnLFxyXG4gICAgLy8gICAgICdyZWFjdC11c2Utd2Vic29ja2V0JyxcclxuICAgIC8vICAgICAnenVzdGFuZCcsXHJcbiAgICAvLyAgICAgJ2F4aW9zJyxcclxuICAgIC8vICAgXSxcclxuICAgIC8vIH0pLFxyXG4gIF0sXHJcbiAgcmVzb2x2ZToge1xyXG4gICAgYWxpYXM6IHtcclxuICAgICAgJ0AnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnLi9zcmMnKSxcclxuICAgIH0sXHJcbiAgfSxcclxuICBidWlsZDoge1xyXG4gICAgbW9kdWxlUHJlbG9hZDogZmFsc2UsXHJcbiAgICB0YXJnZXQ6ICdlc25leHQnLFxyXG4gICAgbWluaWZ5OiBmYWxzZSxcclxuICAgIGNzc0NvZGVTcGxpdDogZmFsc2UsXHJcbiAgfSxcclxuICBvcHRpbWl6ZURlcHM6IHtcclxuICAgIGV4Y2x1ZGU6IFsnQGZmbXBlZy9mZm1wZWcnLCAnQGZmbXBlZy91dGlsJ10sXHJcbiAgfSxcclxuICBzZXJ2ZXI6IHtcclxuICAgIGhlYWRlcnM6IHtcclxuICAgICAgJ0Nyb3NzLU9yaWdpbi1PcGVuZXItUG9saWN5JzogJ3NhbWUtb3JpZ2luJyxcclxuICAgICAgJ0Nyb3NzLU9yaWdpbi1FbWJlZGRlci1Qb2xpY3knOiAncmVxdWlyZS1jb3JwJyxcclxuICAgIH0sXHJcbiAgfSxcclxufSk7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBtZXJnZUNvbmZpZyh2aXRlQ29uZmlnLCB2aXRlc3RDb25maWcpO1xyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBRUEsU0FBUyxnQkFBZ0Isa0JBQWtCLG1CQUFtQjtBQUM5RCxTQUFTLGdCQUFnQiwwQkFBMEI7QUFDbkQsT0FBTyxXQUFXO0FBQ2xCLE9BQU8sVUFBVTtBQUNqQixPQUFPLGtCQUFrQjtBQUV6QixTQUFTLFVBQVUsaUJBQWlCO0FBQ3BDLFNBQVMscUJBQXFCO0FBVDlCLElBQU0sbUNBQW1DO0FBYXpDLFNBQVMsbUJBQWlDO0FBQ3hDLFFBQU0sYUFBYTtBQUVuQixTQUFPO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixNQUFNLGlCQUFpQjtBQUNyQixZQUFNLHVCQUF1QixLQUFLO0FBQUEsUUFDaEMsY0FBYyxZQUFZLFFBQVEsbUJBQW1CLENBQUM7QUFBQSxNQUN4RDtBQUVBLFlBQU0saUJBQWlCLEtBQUs7QUFBQSxRQUMxQjtBQUFBLFFBQ0E7QUFBQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLE1BQU0sU0FBUyxnQkFBZ0IsT0FBTztBQUV6RCxZQUFNLFlBQVksV0FBVyxRQUFRLFlBQVksRUFBRTtBQUNuRCxZQUFNLFVBQVUsZ0JBQWdCLFNBQVM7QUFBQSxJQUMzQztBQUFBLEVBQ0Y7QUFDRjtBQUVBLElBQU0sZUFBZSxtQkFBbUI7QUFBQSxFQUN0QyxNQUFNO0FBQUEsSUFDSixTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFDYixZQUFZO0FBQUEsSUFDWixVQUFVO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixVQUFVLENBQUMsTUFBTTtBQUFBLElBQ25CO0FBQUEsRUFDRjtBQUNGLENBQUM7QUFHRCxJQUFNLGFBQWEsaUJBQWlCO0FBQUEsRUFDbEMsTUFBTTtBQUFBLEVBQ04sU0FBUztBQUFBLElBQ1AsTUFBTSxFQUFFLFNBQVMsQ0FBQyxDQUFDLGlDQUFpQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFBQTtBQUFBLElBRTFELGFBQWE7QUFBQSxJQUNiLGlCQUFpQjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxFQXNCbkI7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNMLEtBQUssS0FBSyxRQUFRLGtDQUFXLE9BQU87QUFBQSxJQUN0QztBQUFBLEVBQ0Y7QUFBQSxFQUNBLE9BQU87QUFBQSxJQUNMLGVBQWU7QUFBQSxJQUNmLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLGNBQWM7QUFBQSxFQUNoQjtBQUFBLEVBQ0EsY0FBYztBQUFBLElBQ1osU0FBUyxDQUFDLGtCQUFrQixjQUFjO0FBQUEsRUFDNUM7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNOLFNBQVM7QUFBQSxNQUNQLDhCQUE4QjtBQUFBLE1BQzlCLGdDQUFnQztBQUFBLElBQ2xDO0FBQUEsRUFDRjtBQUNGLENBQUM7QUFFRCxJQUFPLHNCQUFRLFlBQVksWUFBWSxZQUFZOyIsCiAgIm5hbWVzIjogW10KfQo=
