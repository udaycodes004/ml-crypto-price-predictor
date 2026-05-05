import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

function metricsTerminalLogger() {
  return {
    name: "metrics-terminal-logger",
    apply: "serve" as const,
    configureServer(server: {
      middlewares: {
        use: (
          path: string,
          handler: (
            req: { on: (event: string, cb: (chunk: Buffer) => void) => void },
            res: { statusCode: number; end: (body?: string) => void }
          ) => void
        ) => void;
      };
    }) {
      server.middlewares.use("/__metrics_log", (req, res) => {
        const chunks: Buffer[] = [];

        req.on("data", (chunk) => {
          chunks.push(chunk);
        });

        req.on("end", () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));

            console.log("\nAST+GNN Evaluation Metrics");
            console.table(body.rows);

            res.statusCode = 204;
            res.end();
          } catch (error) {
            console.error("Failed to parse metrics log payload:", error);
            res.statusCode = 400;
            res.end("Invalid payload");
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    metricsTerminalLogger(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
