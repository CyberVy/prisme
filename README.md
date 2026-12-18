# prisme

**Prisme** is a modern, cross-platform application framework designed with the philosophy that "The Web is the Application." It allows you to build a single codebase using web technologies and deploy it as a high-performance Web App, a Progressive Web App (PWA), and a Native Desktop/Mobile application.

## Features

- **True Cross-Platform**: Write once, deploy everywhere—Web, PWA, and Native (Windows, macOS, Linux, iOS, and Android).
- **Web-First Philosophy**: Leverages the power of modern web standards to provide a seamless experience across all platforms.
- **Vite + React 19**: Powered by React 19 and Vite for instant HMR and high-performance builds.
- **Native Performance**: Uses **Tauri 2.0** to provide native system access and small binary sizes with a Rust-based backend.
- **PWA Ready**: Includes a built-in Service Worker architecture for offline capabilities and installation.

## Tech Stack

- **Frontend**: [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- **Native Bridge**: [Tauri](https://tauri.app/) (Rust)
- **Service Worker**: [esbuild](https://esbuild.github.io/) for SW bundling
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/), [Rust](https://www.rust-lang.org/)

## Quick Start / Create New App

Scaffold a new project using the interactive wizard (zero configuration required):

```bash
# Using npm
npm create prisme

# Or using npx / pnpm / bun
npx create-prisme
pnpm create prisme
bun create prisme
```

When working inside this repository, you can run the interactive wizard directly:

```bash
npm run create
# Or specify directory directly:
npm run create -- ../my-app
```

### Attach to an Existing Project

To add a Prisme `frontend/` + `src-tauri/` client into an existing project (preserving its existing `src/` and `package.json`):

```bash
npx prisme attach ../my-existing-project
# Or from inside Prisme:
npm run attach -- ../my-existing-project
```

The `attach` command copies `frontend/`, `src-tauri/`, `public/`, `scripts/`, `cli/debug/`, `cli/lib/`, `cli/plan/`, and frontend tooling configs, incrementally merges shared `.github/` workflows/actions (preserving existing host files unless `--force` is set), keeps your existing `src/` untouched, excludes client/tooling paths (`frontend`, `src-tauri`, `cli`, `vite.config.ts`, etc.) from your existing root `tsconfig.json` (isolating `@/` via `frontend/tsconfig.json`), and merges missing client scripts and dependencies into `package.json`.

## Getting Started (Developing Prisme)

### Prerequisites
#### Web
- [Node.js](https://nodejs.org/)
#### Native (Optional)
- [Rust](https://www.rust-lang.org/)
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```
- [Tauri CLI](https://crates.io/crates/tauri-cli)
```bash
cargo install tauri-cli
```
- [Other System Dependencies](https://tauri.app/start/prerequisites/)

### Installation

```bash
npm install
```

## Development Commands

```bash
npm run create   # Create a new app with the interactive wizard
npm run attach   # Attach a Prisme client to an existing project
npm run dev      # Start the dev server
npm run build    # Build for production
npm run start    # Preview the production build (port 4000)
npm run check    # Lint and typecheck
```

### Running Native App

To start the native application in development mode:
```bash
npm run tauri dev
```

To build the native application for production:
```bash
npm run tauri build
```

To start the native mobile application in development mode:
```bash
npm run tauri ios dev
npm run tauri android dev
```

To build the native mobile application for production:
```bash
npm run tauri ios build
npm run tauri android build
```

## Learn More

- [Vite Documentation](https://vite.dev/guide/) - Next generation frontend tooling.
- [React Documentation](https://react.dev/) - The library for web and native user interfaces.
- [Tauri Documentation](https://tauri.app/learn/) - Framework for building tiny, fast binaries for desktop and mobile.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
