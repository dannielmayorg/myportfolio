# Arquitectura — Myportfolio (Daniel Mayorga)

Portafolio profesional de Daniel Mayorga: creador de contenido, fotógrafo y filmmaker colombiano.
Dev server: `npm run dev -- --port 3001` (puerto 3000 ocupado por proyecto hermano).

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16, App Router, TypeScript |
| Estilos | Tailwind CSS v4 + inline styles (ver advertencia abajo) |
| Almacenamiento | Cloudflare R2 via `@aws-sdk/client-s3` |
| Base de datos | **Ninguna** — todo el contenido vive en `portfolio-content.json` en R2 |
| Auth admin | SHA-256(password + R2_SECRET_ACCESS_KEY) → cookie httpOnly `admin_token` |

---

## Estructura de archivos clave

```
app/
  page.tsx                  ← Server Component — fetcha R2, pasa a PortfolioClient
  layout.tsx
  admin/
    page.tsx                ← Requiere auth, renderiza AdminDashboard
    login/page.tsx
  api/admin/
    content/route.ts        ← GET/PUT del JSON en R2
    login/route.ts
    logout/route.ts
    upload/route.ts         ← Sube archivos a R2, devuelve publicUrl
    storage/route.ts

components/
  PortfolioClient.tsx       ← 'use client', wrapper con TabProvider
  Hero.tsx                  ← Hero section (cream o con foto de fondo)
  Navbar.tsx                ← Fixed top, tabs Videos/Reels/Gráficas + Contactar
  ContentLibrary.tsx        ← Sección de contenido, lee tab activo del contexto
  CategoryRow.tsx           ← Fila horizontal con scroll de cards
  VideoCard.tsx / VideoModal.tsx
  AlbumCard.tsx / AlbumModal.tsx
  AdminDashboard.tsx        ← Panel completo de administración (client)

contexts/
  TabContext.tsx            ← Estado del tab activo (videos | reels | graficas)

lib/
  content.ts                ← getContent() / putContent() — lee/escribe R2
  r2.ts                     ← Cliente S3 configurado para R2
  auth.ts                   ← isAuthorized() — valida cookie admin_token

types/
  index.ts                  ← LongVideo, Reel, GraphicPiece, SiteSettings, PortfolioContent
```

---

## Flujo de datos principal

```
R2 (portfolio-content.json)
        ↓  getContent()
app/page.tsx  [Server Component]
        ↓  content prop
PortfolioClient.tsx  [Client — provee TabProvider]
        ├── Navbar.tsx        [escribe tab via setTab()]
        └── ContentLibrary.tsx [lee tab via useTab()]
            └── CategoryRow → VideoCard / AlbumCard
```

**Por qué este patrón:** `page.tsx` debe ser Server Component para hacer el fetch a R2.
El estado del tab es del cliente. `TabContext` es el puente sin necesidad de prop drilling a través de server components. No intentar usar `useTab()` en `page.tsx`.

---

## Tipos de contenido

```ts
SiteSettings {
  heroImage: string           // URL foto de fondo (vacío = hero cream #F7F6F0)
  heroTitle: string           // Usa \n para salto de línea
  heroSubtitle: string
  heroTitleSize?: number      // rem, rango 3-10, default 6.5
}

LongVideo {
  id, title, description, youtubeUrl
  thumbnailGif: string        // OPCIONAL — puede quedar vacío
  year?: string, tags?: string[]
}

Reel {
  id, title, description, url
  platform: 'youtube' | 'tiktok'
  thumbnailGif: string        // OPCIONAL
  year?: string
}

GraphicPiece {
  id, title, description
  coverImage: string          // OPCIONAL
  images: string[]            // Álbum de imágenes
  year?: string, tags?: string[]
}
```

---

## Admin panel

- URL: `/admin` (redirige a `/admin/login` si no hay cookie)
- Contraseña: en `.env.local` como `ADMIN_PASSWORD`
- Tabs: Hero/Ajustes · Videos · Reels · Gráficas
- Todos los campos de imagen/GIF son **opcionales** — el botón Guardar nunca los exige
- El slider "Tamaño del título" (3-10rem) controla `heroTitleSize` en settings
- Actualizar contenido vía curl:
  ```bash
  curl -c /tmp/c.txt -X POST http://localhost:3001/api/admin/login \
    -H "Content-Type: application/json" -d '{"password":"..."}'
  curl -b /tmp/c.txt http://localhost:3001/api/admin/content          # GET
  curl -b /tmp/c.txt -X PUT http://localhost:3001/api/admin/content \
    -H "Content-Type: application/json" -d '{...}'                    # PUT
  ```

---

## Sistema de diseño

**Referencia visual:** Notion.com (estética cream, tipografía bold, botones pill).
Color de acento de marca: `#FF4619` (rojo-naranja).

| Token | Valor |
|---|---|
| Background | `#F7F6F0` (cream) |
| Superficie | `#FFFFFF` |
| Texto principal | `#0A0A0A` |
| Texto secundario | `#6B6B6B` |
| Acento | `#FF4619` |
| Bordes | `rgba(0,0,0,0.07)` o `#e5e5e5` |

**Botones — siempre `rounded-full` (pill), NUNCA `rounded-xl`:**
```
CTA hero:        style={{ fontSize: '15px', padding: '14px 28px', letterSpacing: '0.01em' }}
Tabs navbar:     style={{ fontSize: '14px', padding: '9px 18px',  letterSpacing: '0.01em' }}
Contactar:       style={{ fontSize: '15px', padding: '10px 20px', letterSpacing: '0.01em' }}
```

**Título hero:**
```jsx
style={{ fontSize: `clamp(3.2rem, 8vw, ${settings.heroTitleSize ?? 6.5}rem)`, letterSpacing: '-0.04em', lineHeight: '1.04' }}
```

**Subtítulo hero:**
```jsx
style={{ fontSize: '1.1rem', color: '#6B6B6B', maxWidth: '30rem', margin: '0 auto 2.5rem', lineHeight: '1.65', textAlign: 'center' }}
```

---

## Advertencia crítica — Tailwind v4 JIT

**Las clases Tailwind nuevas (no presentes en el build inicial) no se compilan en hot reload.**
Clases como `px-8`, `py-4`, `tracking-wide`, `leading-[1.04]`, `tracking-[-0.04em]` añadidas
después del primer build simplemente no aparecen en el CSS. El elemento se ve igual.

**Regla:** Para cualquier propiedad visual nueva usar siempre `style={{}}` inline:
```jsx
// MAL — puede no compilar
<button className="px-8 py-4 tracking-wide">

// BIEN — siempre funciona
<button style={{ padding: '14px 28px', letterSpacing: '0.07em' }}>
```

Clases que SÍ estaban desde el build inicial (como `rounded-full`, `bg-[#0A0A0A]`, `text-white`,
`flex`, `items-center`) funcionan con normalidad.

---

## Gotchas adicionales

- **Safari + gradientes Tailwind:** Nunca usar `from-[hex] via-[hex] to-[hex]`. Para overlays sobre foto: `style={{ background: 'rgba(0,0,0,0.55)' }}`.
- **`*{ margin:0; padding:0 }`** en globals.css resetea todo — `mx-auto` puede no funcionar en elementos nuevos. Usar `style={{ margin: '0 auto' }}`.
- **Hero con foto** usa `min-h-screen` + overlay inline. **Hero sin foto** usa `min-h-[88vh]` + `bg-[#F7F6F0]`.
- **`heroImage` vacío** activa la versión cream del hero automáticamente.
