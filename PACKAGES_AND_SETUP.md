# Packages & Required Setup Files

This document lists all required files, configuration, scripts, and npm packages used in the **r-one-prototype** (`0.1.0`) repository.

---

## 1. Environment & Prerequisites

- **Node.js**: `v22.23.4` (or compatible LTS)
- **npm**: `10.9.9` (with `legacy-peer-deps=true` configured via `.npmrc`)
- **Dev Server**: Vite on `http://localhost:3001` (auto-opens browser)
- **Build Output**: `build/` directory (`tsc && vite build`)

---

## 2. Required Files to Install & Run

### Core Configuration & Build Files
| File | Purpose |
| --- | --- |
| `package.json` | Defines dependencies, devDependencies, npm scripts, browserslist, and package overrides |
| `package-lock.json` | Locks exact dependency resolution tree |
| `.npmrc` | Sets `legacy-peer-deps=true` (required during `npm install` for peer dependency compatibility) |
| `tsconfig.json` | TypeScript compiler options (`ESNext`, `strict: true`, `react-jsx`, `d3-dispatch` path mapping) |
| `tsconfig.node.json` | TypeScript config for Node/Vite config files |
| `vite.config.ts` | Vite configuration (`@vitejs/plugin-react`, `vite-tsconfig-paths`, port `3001`, `outDir: 'build'`, React/MobX aliases & dedupe) |
| `index.html` | Application HTML entry point |
| `netlify.toml` | Netlify deployment configuration |

### Application & Asset Directories
| Path | Purpose |
| --- | --- |
| `src/` | Application source code (pages, components, views, data, utils, styles, types) |
| `public/` | Static public assets (images, stages, connectors, manifests, PDFs) |
| `packages/iris-gantt-1.2.7.tgz` | Local tarball package archive for `iris-gantt` |

---

## 3. Installation & Available Scripts

Install all packages (uses `.npmrc` `legacy-peer-deps=true` automatically):
```bash
npm install
```

Or explicitly:
```bash
npm install --legacy-peer-deps
```

### NPM Scripts (`package.json`)
| Script | Command | Description |
| --- | --- | --- |
| `dev` / `start` | `vite` | Start Vite development server on port `3001` |
| `build` | `tsc && vite build` | Type-check with TypeScript and build production bundle into `build/` |
| `build:ci` | `npm run build` | CI build alias |
| `preview` | `vite preview` | Preview the production build locally |

### Package Overrides (`package.json`)
To prevent duplicate instances across Formily, Designable, React DnD, and D3 types:
- `react`: `$react`
- `react-dom`: `$react-dom`
- `react-dnd`: `$react-dnd`
- `react-dnd-html5-backend`: `$react-dnd-html5-backend`
- `@types/d3-dispatch`: `3.0.2`

---

## 4. Runtime Dependencies (`dependencies`)

### Core React & Routing
| Package | Version |
| --- | --- |
| `react` | `^18.3.1` |
| `react-dom` | `^18.3.1` |
| `react-router-dom` | `^6.22.1` |

### UI Frameworks, Styling & Icons
| Package | Version |
| --- | --- |
| `antd` | `^5.14.1` |
| `@ant-design/icons` | `^6.0.0` |
| `rsuite` | `^5.83.4` |
| `@emotion/react` | `^11.11.3` |
| `@emotion/styled` | `^11.11.0` |
| `styled-components` | `^6.1.19` |
| `@fortawesome/fontawesome-svg-core` | `^7.1.0` |
| `@fortawesome/free-solid-svg-icons` | `^7.1.0` |
| `@fortawesome/react-fontawesome` | `^0.2.0` |
| `react-icons` | `^5.5.0` |
| `lottie-react` | `^2.4.1` |

### Form Builders, Designable & State Management
| Package | Version |
| --- | --- |
| `@formily/antd-v5` | `^1.2.4` |
| `@formily/core` | `^2.3.7` |
| `@formily/react` | `^2.3.7` |
| `@antd5-designable/designable-core` | `^1.0.1` |
| `@antd5-designable/designable-formily-antd` | `^1.0.1` |
| `@antd5-designable/designable-formily-setters` | `^1.0.0` |
| `@antd5-designable/designable-formily-transformer` | `^1.0.0` |
| `@antd5-designable/designable-react` | `^1.0.3` |
| `@antd5-designable/designable-shared` | `^1.0.1` |
| `@designable/react` | `^1.0.0-beta.45` |
| `@react-form-builder/components-rsuite` | `^10.2.0` |
| `@react-form-builder/core` | `^10.2.0` |
| `@react-form-builder/designer` | `^10.2.0` |
| `mobx` | `^6.13.5` |
| `mobx-react` | `^9.2.0` |
| `immutability-helper` | `^3.1.1` |

### Drag & Drop
| Package | Version |
| --- | --- |
| `@dnd-kit/core` | `^6.3.1` |
| `@dnd-kit/sortable` | `^10.0.0` |
| `@dnd-kit/utilities` | `^3.2.2` |
| `react-dnd` | `^16.0.1` |
| `react-dnd-html5-backend` | `^16.0.1` |

### Charts, Visualizations & Gantt
| Package | Version |
| --- | --- |
| `@ant-design/charts` | `^2.6.0` |
| `@ant-design/plots` | `^2.6.0` |
| `echarts` | `^5.6.0` |
| `echarts-for-react` | `^3.0.2` |
| `recharts` | `^2.12.0` |
| `react-google-charts` | `^5.2.1` |
| `iris-gantt` | `^1.5.8` |
| `wx-react-gantt` | `^1.3.1` |

### Maps
| Package | Version |
| --- | --- |
| `leaflet` | `^1.9.4` |
| `react-leaflet` | `^4.2.1` |

### Export, Dates, Numbers & Analytics
| Package | Version |
| --- | --- |
| `html2canvas` | `^1.4.1` |
| `jspdf` | `^3.0.4` |
| `jspdf-autotable` | `^5.0.2` |
| `xlsx` | `^0.18.5` |
| `date-fns` | `^2.30.0` |
| `dayjs` | `^1.11.13` |
| `react-number-format` | `^5.4.5` |
| `@contentsquare/tag-sdk` | `^1.1.0` |
| `web-vitals` | `^3.5.2` |

### Testing & Runtime Type Packages
| Package | Version |
| --- | --- |
| `@testing-library/jest-dom` | `^6.4.2` |
| `@testing-library/react` | `^14.2.1` |
| `@testing-library/user-event` | `^14.5.2` |
| `@types/html2canvas` | `^0.5.35` |
| `@types/jest` | `^29.5.12` |
| `@types/jspdf` | `^1.3.3` |
| `@types/leaflet` | `^1.9.20` |
| `@types/react-router-dom` | `^5.3.3` |
| `@types/styled-components` | `^5.1.36` |

---

## 5. Development Dependencies (`devDependencies`)

| Package | Version |
| --- | --- |
| `@types/echarts` | `^4.9.22` |
| `@types/node` | `^22.15.2` |
| `@types/react` | `^18.3.23` |
| `@types/react-dom` | `^18.3.7` |
| `@types/react-icons` | `^2.2.7` |
| `@vitejs/plugin-react` | `^4.2.1` |
| `less` | `^4.9.0` |
| `typescript` | `^4.9.5` |
| `vite` | `^5.1.4` |
| `vite-tsconfig-paths` | `^4.3.1` |

---

## 6. Browserslist Targets

- **Production**: `>0.2%`, `not dead`, `not op_mini all`
- **Development**: `last 1 chrome version`, `last 1 firefox version`, `last 1 safari version`
