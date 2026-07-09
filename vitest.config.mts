import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Vitest 4 transforms with oxc, which ignores the Vite-level `esbuild.jsx`
// option — so the automatic JSX runtime has to come from the React plugin,
// otherwise .tsx render tests fail with "React is not defined".
export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: ["./src/tests/setup.ts"],
        include: ["src/tests/**/*.test.{ts,tsx}"],
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            exclude: ["src/tests/**", "**/*.config.*"],
        },
    },
});
