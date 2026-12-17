import { readFile, writeFile } from 'node:fs/promises';
import { render } from '../.prerender/prerender.js';
const html = await readFile('dist/index.html', 'utf8');
const marker = '<div id="root"></div>';
if (!html.includes(marker)) throw new Error('HTML root not found');
const rendered = render();
if (!rendered.includes('Tecnologia para um futuro mais humano') || !rendered.includes('Sobre a Itten')) throw new Error('Missing institutional text');
await writeFile('dist/index.html', html.replace(marker, `<div id="root">${rendered}</div>`).replace('</head>', '<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript></head>'));
