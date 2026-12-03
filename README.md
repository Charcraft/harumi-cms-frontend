# Harumi.Dev Studio — Frontend CMS (React 19 + TypeScript + Vite)

Interfaz de administración web (**CMS Headless**) desarrollada bajo arquitectura **MVVM** para la materia de **Aplicaciones Web** (Universidad Politécnica de Chiapas · Grupo `4.° C`).

### Enlaces en producción
- **Panel CMS desplegado:** https://harumi-cms-frontend.vercel.app
- **Backend API + Swagger Docs:** https://harumi-cms-api.vercel.app/docs
- **Repositorio de la API:** https://github.com/Charcraft/harumi-cms-api
- **Landing Profesional en vivo:** https://harumi-cms-api.vercel.app/site/landing/
- **Blog Personal en vivo:** https://harumi-cms-api.vercel.app/site/blog/

Permite organizar, editar, previsualizar en tiempo real y medir los dos sitios de **Harumi Jacqueline Rincón Acero**:
- **Landing Profesional (`landing web`)** — Portada y Hero, Lenguajes, Proyectos, Eventos y Torneos de Robótica, Certificaciones, SEO y paleta *coquette*.
- **Blog Personal (`harumi-dev-blog`)** — Publicaciones, auditoría editorial, carrusel *Projekt* de destacados y moderación de comentarios.

---

## Características clave de UI/UX

- **Diseño editorial limpio y sin saturación:** navegación agrupada en barra lateral (`General`, `Landing Profesional`, `Blog Personal`, `Sistema y Utilidades`) con una vista dedicada e independiente para cada sección editable.
- **Vista previa real con CSS original cargado:** cada pantalla de edición incluye un panel dividido con un `<iframe>` que carga el archivo `styles.css` real de Harumi (degradado pastel, marco con moño, tarjetas con flor seca, carrusel *Projekt* y cuadrícula del blog), actualizado en cada pulsación de teclado con cambio de alcance (`Sección` vs `Página completa`) y vista responsiva (`Escritorio`, `Tablet 768px`, `Móvil 390px`).
- **Estadísticas reales y herramientas prácticas:** tablero conectado a la **Metrics API** (visitas diarias Landing vs Blog, visitantes únicos, retención, fuentes de tráfico y checklist de salud editorial), biblioteca multimedia con subida real, vista previa SEO de Google, respaldo JSON completo y bitácora de auditoría.

---

## Arquitectura MVVM del proyecto

```text
src/
├── core/
│   ├── api/cmsApi.ts                 # Cliente HTTP tipado (JWT + Idempotency-Key)
│   ├── model/types.ts                # Modelos TypeScript del dominio
│   ├── styles/tokens.css             # Sistema de diseño Harumi Studio
│   ├── view/AppShell.tsx             # Shell responsivo + barra lateral agrupada
│   └── viewmodel/useCmsAppViewModel.ts
├── shared/
│   ├── components/                   # RealSitePreview, ImagePickerField
│   └── preview/renderSiteHtml.ts     # Motor HTML con styles.css real de Harumi
└── modules/
    ├── auth/                         # Inicio de sesión JWT
    ├── dashboard/                    # Resumen y estadísticas (Metrics API)
    ├── landing-hero/                 # Vista independiente: Portada, Hero, Tema y Footer
    ├── landing-skills/               # Vista independiente: Lenguajes y Tecnologías
    ├── landing-projects/             # Vista independiente: Proyectos
    ├── landing-events/               # Vista independiente: Eventos y Torneos
    ├── landing-certs/                # Vista independiente: Certificaciones
    ├── blog-posts/                   # Vista independiente: Publicaciones y Carrusel Projekt
    ├── blog-comments/                # Vista independiente: Moderación de Comentarios
    ├── cms-core/                     # Vista independiente: Plantillas y Flujo Editorial
    └── tools-media/                  # Vista independiente: Medios, SEO, Backup y Swagger
```

---

## Ejecución local

```bash
npm install
cp .env.example .env
# Configura VITE_API_URL apuntando a tu instancia de harumi-cms-api
npm run dev
```

### Build de producción

```bash
npm run build
```
