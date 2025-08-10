import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
  const isProduction = mode === "production";

  return {
    plugins: [
      react({
        jsxRuntime: "automatic",
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      outDir: "dist",
      sourcemap: false,
      minify: isProduction ? "esbuild" : false,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        input: path.resolve(__dirname, "index.html"),
        output: {
          entryFileNames: "assets/[name]-[hash].js",
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash].[ext]",
          manualChunks: {
            // Keep React ecosystem together to prevent useState errors
            react: ['react', 'react-dom', 'react-router-dom'],
            // UI components
            ui: ['lucide-react', 'react-hot-toast', 'react-hook-form', 'react-query'],
            // Utilities and state
            vendor: ['axios', 'zustand', 'clsx', 'tailwind-merge', 'class-variance-authority']
          },
        },
      },
      target: "esnext",
    },
    define: {
      __APP_VERSION__: JSON.stringify("1.0.0"),
      "process.env.NODE_ENV": JSON.stringify(mode),
    },
    // Set NODE_ENV properly for production builds
    envPrefix: ['VITE_', 'NODE_ENV'],
    server: {
      port: 3000,
      host: true,
      proxy: {
        // Proxy API calls to Express server
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
          configure: (proxy, _options) => {
            proxy.on('error', (err, _req, _res) => {
              console.log('Proxy error:', err);
            });
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log('Proxying request:', req.method, req.url, '-> http://localhost:5000' + req.url);
            });
            proxy.on('proxyRes', (proxyRes, req, _res) => {
              console.log('Proxy response:', req.url, '->', proxyRes.statusCode);
            });
          },
        },
      },
    },
  };
});
