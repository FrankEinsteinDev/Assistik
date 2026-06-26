# Assistik — Roadmap Técnico MVP Beta v0.1.0

> Herramienta de reclutamiento automatizado para TikTok LIVE Backstage  
> Chrome Extension · Manifest V3 · Side Panel

---

## Estructura de Directorios

```
Assistik/
├── manifest.json                          # Manifest V3 (sidePanel, tabs, scripting, clipboardWrite)
├── package.json                           # Dependencias: Svelte 5, CRXJS, Supabase, SheetJS, Lucide
├── vite.config.ts                         # Vite + CRXJS + Svelte + SCSS auto-injection
├── vitest.config.ts                       # Tests scoped solo al dominio
├── tsconfig.json                          # Path aliases: @domain, @adapters, @shared, @sidepanel
├── svelte.config.js                       # vitePreprocess para SCSS/TS en .svelte
├── .eslintrc.cjs                          # ESLint: TS + Svelte + webextensions
├── .prettierrc                            # Prettier + svelte plugin
├── .gitignore
│
├── public/
│   └── icons/                             # icon-16.png, icon-48.png, icon-128.png
│
├── src/
│   ├── vite-env.d.ts                      # Svelte/Vite type references
│   ├── scss.d.ts                          # CSS Modules type declarations
│   │
│   ├── shared/                            # Contratos compartidos (sin lógica)
│   │   ├── types.ts                       # RecruitUser, UserBatch, ScanResult, etc.
│   │   ├── constants.ts                   # BATCH_SIZE, COOLDOWN_*, VALIDATION_*
│   │   └── messaging.ts                   # Wrappers tipados sobre chrome.runtime
│   │
│   ├── domain/                            # 🔷 HEXAGONAL: Núcleo de negocio
│   │   ├── ports/                         # Interfaces (contratos)
│   │   │   ├── IAuthPort.ts
│   │   │   ├── IClipboardPort.ts
│   │   │   ├── IStoragePort.ts
│   │   │   ├── ITabPort.ts
│   │   │   ├── IExcelPort.ts
│   │   │   └── index.ts
│   │   ├── services/                      # Lógica pura (100% testeable)
│   │   │   ├── BatchService.ts            # Agrupación en lotes de 30, progresión
│   │   │   ├── ValidationService.ts       # Regla "disponible" + "normal"
│   │   │   ├── TimerService.ts            # Cooldown heurístico gaussiano
│   │   │   ├── MessageService.ts          # Plantillas con {{variables}}
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── adapters/                          # 🔶 HEXAGONAL: Infraestructura
│   │   ├── chrome/
│   │   │   ├── ChromeStorageAdapter.ts    # → IStoragePort
│   │   │   ├── ChromeTabAdapter.ts        # → ITabPort
│   │   │   └── ChromeClipboardAdapter.ts  # → IClipboardPort
│   │   ├── supabase/
│   │   │   ├── supabaseClient.ts          # Cliente con chrome.storage backend
│   │   │   └── SupabaseAuthAdapter.ts     # → IAuthPort
│   │   └── excel/
│   │       └── SheetJSAdapter.ts          # → IExcelPort
│   │
│   ├── background/
│   │   └── service-worker.ts              # Message routing, tab tracking, sidePanel global
│   │
│   ├── content/
│   │   └── backstage-scanner.ts           # DOM scanner (read-only, zero injection)
│   │
│   └── sidepanel/                         # 🟢 UI (única interfaz visual)
│       ├── sidepanel.html                 # Entry point HTML
│       ├── main.ts                        # Mount Svelte + global styles
│       ├── App.svelte                     # Root — routing, auth, cooldown orchestration
│       ├── App.module.scss
│       ├── stores/
│       │   ├── authStore.ts               # Sesión, roles, loading
│       │   ├── batchStore.ts              # Lotes, template, scan results
│       │   └── uiStore.ts                 # Cooldown, toasts, view routing
│       ├── components/
│       │   ├── Header.svelte + .module.scss
│       │   ├── LoginView.svelte + .module.scss
│       │   ├── BatchManager.svelte + .module.scss
│       │   ├── UserList.svelte + .module.scss
│       │   ├── MessageComposer.svelte + .module.scss
│       │   └── CooldownTimer.svelte + .module.scss
│       └── styles/
│           ├── _variables.scss            # Design tokens (navy/coral palette)
│           ├── _mixins.scss               # Reusable patterns
│           └── global.scss                # Reset, typography, scrollbar
│
└── tests/
    └── domain/
        ├── BatchService.test.ts           # 10 tests
        ├── ValidationService.test.ts      # 10 tests
        └── TimerService.test.ts           # 7 tests
```

---

## Arquitectura Hexagonal

```mermaid
graph TB
    subgraph UI["Side Panel (Svelte)"]
        App["App.svelte"]
        Stores["Stores (auth, batch, ui)"]
        Components["Components"]
    end

    subgraph Domain["Dominio (Puro)"]
        BS["BatchService"]
        VS["ValidationService"]
        TS["TimerService"]
        MS["MessageService"]
        Ports["Ports (Interfaces)"]
    end

    subgraph Adapters["Adaptadores (Infra)"]
        CA["ChromeTabAdapter"]
        CS["ChromeStorageAdapter"]
        CC["ChromeClipboardAdapter"]
        SA["SupabaseAuthAdapter"]
        EA["SheetJSAdapter"]
    end

    subgraph Browser["APIs Chrome"]
        CT["chrome.tabs"]
        CST["chrome.storage"]
        CSP["chrome.sidePanel"]
        CR["chrome.runtime"]
        NC["navigator.clipboard"]
    end

    App --> Stores
    Stores --> BS
    Stores --> VS
    Stores --> TS
    Stores --> MS
    App --> CA
    App --> SA
    App --> EA
    App --> CC

    CA --> CT
    CS --> CST
    CC --> NC
    SA -.-> CR

    Ports -.- CA
    Ports -.- CS
    Ports -.- CC
    Ports -.- SA
    Ports -.- EA

    style Domain fill:#1A1A2E,color:#fff
    style Adapters fill:#E94560,color:#fff
    style UI fill:#10B981,color:#fff
```

---

## Flujo Operativo Multi-Pestaña

```mermaid
sequenceDiagram
    participant SP as Side Panel
    participant BG as Service Worker
    participant TA as Pestaña A (Búsqueda)
    participant TB as Pestaña B (Mensajería)

    Note over SP: 1. Login vía Supabase
    SP->>SP: 2. Carga Excel → Lotes de 30

    SP->>SP: 3. Copiar lote al portapapeles
    Note over TA: Reclutador pega en búsqueda

    SP->>BG: 4. SCAN_REQUEST
    BG->>TA: Forward SCAN_REQUEST
    TA->>TA: Escanear tabla DOM
    TA->>BG: ScanResult[]
    BG->>SP: Forward resultados

    SP->>SP: 5. Mostrar válidos ("disponible" + "normal")
    SP->>SP: Copiar username del primer válido

    Note over TB: Reclutador busca usuario en Tab B
    SP->>SP: 6. Formatear mensaje → clipboard
    Note over TB: Reclutador pega (Ctrl+V) y envía

    SP->>SP: 7. Marcar como contactado
    SP->>SP: 8. Cooldown 6s-12s (gaussiano)
    Note over SP: Botón "Siguiente" bloqueado
    SP->>SP: 9. Repetir desde paso 5
```

---

## Roadmap Temporal

### Fase 1 — Fundación (Completado ✅)
- [x] Estructura de directorios completa
- [x] `package.json` con todas las dependencias
- [x] `vite.config.ts` + `manifest.json` (permisos correctos)
- [x] Arquitectura hexagonal: Ports, Services, Adapters
- [x] Design system SASS (variables + mixins + global)
- [x] Content Script para escaneo de DOM
- [x] Service Worker con routing de mensajes
- [x] Side Panel: Login, BatchManager, UserList, MessageComposer, CooldownTimer
- [x] Svelte stores para estado global persistente
- [x] Tests unitarios: BatchService, ValidationService, TimerService
- [x] CSS Modules en todos los componentes

### Fase 2 — Integración (Siguiente paso)
- [ ] Instalar Node.js y ejecutar `npm install`
- [ ] Configurar credenciales Supabase reales en `src/shared/constants.ts`
- [ ] Crear tabla `profiles` en Supabase con columna `role`
- [ ] Generar iconos (16/48/128px) en `public/icons/`
- [ ] Compilar con `npm run dev` y cargar en `chrome://extensions`
- [ ] Ejecutar tests: `npm run test`

### Fase 3 — Hardening para Beta
- [ ] Validar selectores del Content Script contra DOM real de Backstage
- [ ] Implementar persistencia de estado con `chrome.storage.local`
- [ ] Control de sesión única concurrente (Supabase RLS)
- [ ] Edge Function `invite_team_member` en Supabase
- [ ] Manejo de errores de red y reconexión

### Fase 4 — Entrega a Testers (4 entrenadores)
- [ ] Build de producción: `npm run build`
- [ ] Empaquetar como `.zip` para distribución
- [ ] Documentación de usuario para los 4 testers
- [ ] Canal de feedback (formulario o chat)

---

## Decisiones Clave de Diseño

| Decisión | Justificación |
|---|---|
| **Side Panel global** (`openPanelOnActionClick: true`) | No se reinicia al cambiar de pestaña — mantiene estado del lote activo |
| **Zero DOM injection** | El Content Script solo lee; no inyecta HTML/CSS en Backstage |
| **Cooldown gaussiano** (Box-Muller) | Distribución natural de delays evita patrones detectables por antibot |
| **CSS Modules obligatorio** | Encapsulamiento estricto — evita colisiones y permite scoping automático |
| **Svelte stores (writable/derived)** | Estado reactivo compartido entre componentes sin prop-drilling |
| **Supabase con chrome.storage backend** | Sesiones persisten entre contextos de la extensión |
| **Clipboard en Side Panel** | `navigator.clipboard.writeText()` funciona en el contexto del panel |

---

## Arranque Rápido

```bash
# 1. Instalar Node.js (>=18) si no está instalado
# 2. Instalar dependencias
npm install

# 3. Configurar Supabase
# Editar src/shared/constants.ts con URL y ANON_KEY reales

# 4. Desarrollo con HMR
npm run dev

# 5. Cargar en Chrome
# chrome://extensions → Developer mode → Load unpacked → dist/

# 6. Tests
npm run test
```
