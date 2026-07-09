import js from "@eslint/js";
import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
    {
        // Lint application source only. Build/CLI/config files are intentionally excluded:
        //  - dist/, out/, node_modules/: build output and deps
        //  - src/**/generated/**: pac-generated manifest types, refreshed on every build
        //  - scripts/, vite-plugins/: Node-side CLI and build plugins, not React code
        //  - *.config.{js,ts,mts}: vite/vitest/eslint configs — stable, dev-only, low value to lint
        ignores: [
            "dist/**",
            "out/**",
            "node_modules/**",
            "src/**/generated/**",
            "scripts/**",
            "vite-plugins/**",
            "*.config.js",
            "*.config.ts",
            "*.config.mts",
        ],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ["src/**/*.{ts,tsx}"],
        plugins: {
            react,
            "react-hooks": reactHooks,
        },
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            globals: { ...globals.browser },
            parserOptions: {
                ecmaFeatures: { jsx: true },
            },
        },
        settings: {
            react: { version: "detect" },
        },
        rules: {
            // Anti-spaghetti budget
            "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
            "max-lines-per-function": ["error", { max: 80, skipBlankLines: true, skipComments: true }],
            complexity: ["error", 10],

            // Type safety
            "@typescript-eslint/no-explicit-any": "error",
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],

            // Hygiene
            "no-console": ["error", { allow: ["warn", "error"] }],

            // React
            "react/jsx-key": "error",
            "react/jsx-uses-react": "off",
            "react/react-in-jsx-scope": "off",
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": "warn",
        },
    },
    {
        files: ["src/**/*.test.{ts,tsx}"],
        rules: {
            // Tests legitimately need long describe blocks and arrange/act/assert ceremony.
            "max-lines": "off",
            "max-lines-per-function": "off",
        },
    },
];
