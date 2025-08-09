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
          manualChunks: (id) => {
            // Create more granular chunks for better caching
            if (id.includes('node_modules')) {
              // Core React libraries
              if (id.includes('react') || id.includes('react-dom')) {
                return 'react';
              }
              // Router
              if (id.includes('react-router')) {
                return 'router';
              }
              // UI libraries
              if (id.includes('lucide-react') || id.includes('react-hot-toast')) {
                return 'ui';
              }
              // HTTP and state management
              if (id.includes('axios') || id.includes('zustand')) {
                return 'state';
              }
              // Forms and validation
              if (id.includes('react-hook-form') || id.includes('react-query')) {
                return 'forms';
              }
              // Utilities
              if (id.includes('clsx') || id.includes('tailwind') || id.includes('class-variance-authority')) {
                return 'utils';
              }
              // Everything else from node_modules
              return 'vendor';
            }
            // Admin pages
            if (id.includes('src/pages/admin')) {
              return 'admin';
            }
            // Customer pages
            if (id.includes('src/pages/customer')) {
              return 'customer';
            }
            // Farmer pages
            if (id.includes('src/pages/farmer')) {
              return 'farmer';
            }
            // Driver pages
            if (id.includes('src/pages/driver')) {
              return 'driver';
            }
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
