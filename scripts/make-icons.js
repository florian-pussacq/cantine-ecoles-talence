/**
 * Produit les icônes PNG de l'application à partir de `static/favicon.svg`.
 *
 *     node scripts/make-icons.js
 *
 * Le favicon est la seule source de la marque — une pomme rouge — et les PNG
 * en sont des rendus, posés sur le fond de la palette claire. Les rendre par
 * le navigateur plutôt que les redessiner évite d'avoir deux dessins qui
 * divergent : on retouche le SVG, on relance ce script.
 *
 * Ni le logo ni la charte de la Ville de Talence : cette application n'est pas
 * un service municipal et ne doit pas pouvoir être prise pour tel.
 *
 * `CHROMIUM_PATH` désigne un autre Chromium que celui de Playwright, si celui-ci
 * n'est pas installé.
 */

import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const FOND = '#F2F3F0'; // --fond
const OUT = 'static/icons';

/** Taille de l'image, part de la surface occupée par la pomme. */
const ICONES = [
  // Icônes standard : la marque occupe presque toute la surface.
  { fichier: 'icone-192.png', taille: 192, part: 0.84 },
  { fichier: 'icone-512.png', taille: 512, part: 0.84 },
  // Masquable : tenir dans le cercle de sécurité de 80 %, sans quoi Android rogne.
  { fichier: 'icone-512-masquable.png', taille: 512, part: 0.6 },
  // iOS n'utilise pas le manifeste et réclame sa propre icône.
  { fichier: 'apple-touch-icon.png', taille: 180, part: 0.84 }
];

const svg = readFileSync('static/favicon.svg', 'utf8');
const source = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const { fichier, taille, part } of ICONES) {
    const page = await navigateur.newPage({
      viewport: { width: taille, height: taille },
      deviceScaleFactor: 1
    });
    const cote = Math.round(taille * part);
    await page.setContent(
      `<body style="margin:0;width:${taille}px;height:${taille}px;display:grid;place-items:center;background:${FOND}">` +
        `<img src="${source}" width="${cote}" height="${cote}"></body>`
    );
    await page.locator('img').evaluate((img) => /** @type {HTMLImageElement} */ (img).decode());
    await page.screenshot({ path: `${OUT}/${fichier}` });
    await page.close();
  }
} finally {
  await navigateur.close();
}

console.log(`Icônes écrites dans ${OUT}/`);
