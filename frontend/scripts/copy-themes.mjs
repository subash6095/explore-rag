// Copies the two PrimeReact theme files (light + dark of the same family) into public/themes
// so the app can swap them at runtime via <link id="theme-link">. Fonts are identical in both
// themes and shared from public/themes/fonts. Run: npm run themes
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const src = 'node_modules/primereact/resources/themes'
const out = 'public/themes'
mkdirSync(join(out, 'fonts'), { recursive: true })
for (const name of ['lara-light-blue', 'lara-dark-blue']) {
  copyFileSync(join(src, name, 'theme.css'), join(out, `${name}.css`))
}
for (const f of readdirSync(join(src, 'lara-light-blue', 'fonts'))) {
  copyFileSync(join(src, 'lara-light-blue', 'fonts', f), join(out, 'fonts', f))
}
console.log('Themes copied to', out)
