const fs = require('node:fs');
const path = require('node:path');
const { getDirectorGroups, directorCardContent } = require('../home.js');

const file = path.join(__dirname, '..', 'directors.html');
const html = fs.readFileSync(file, 'utf8');
const start = '            <!-- Director links: start -->';
const end = '            <!-- Director links: end -->';
const first = html.indexOf(start);
const last = html.indexOf(end);
if (first < 0 || last <= first) {
    throw new Error('directors.html の監督リンク生成範囲を確認してください。');
}

const ids = new Set();
const lines = [];
for (const group of getDirectorGroups()) {
    lines.push(`            <h2 class="director-category-title director-category-title--cards" id="${group.id}">${group.label}</h2>`);
    lines.push('            <div class="director-card-grid">');
    for (const director of group.items) {
        const { id } = director;
        if (!/^[a-z0-9_-]+$/i.test(id) || ids.has(id)) {
            throw new Error(`監督IDが不正または重複しています: ${id}`);
        }
        ids.add(id);
        lines.push(`                <a class="director-item director-item--card theme-director--${id}" href="timeline.html?d1=${id}">
                    ${directorCardContent(director)}
                </a>`);
    }
    lines.push('            </div>');
}

const updated = [html.slice(0, first + start.length), ...lines, html.slice(last)].join('\n');
fs.writeFileSync(file, updated);
console.log(`directors.html: ${ids.size} directors`);
