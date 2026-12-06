// Monta o site de apresentação em dist-site/:
//   - tudo da pasta site/ (menos os LEIA-ME);
//   - as páginas legais OFICIAIS de public/ (privacidade, termos, excluir-conta),
//     copiadas na hora para existir uma fonte só e nunca ficarem diferentes.
// Uso: node scripts/montar-site.js
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const origem = path.join(raiz, 'site');
const destino = path.join(raiz, 'dist-site');
const PAGINAS_LEGAIS = ['privacidade.html', 'termos.html', 'excluir-conta.html'];

fs.rmSync(destino, { recursive: true, force: true });
fs.cpSync(origem, destino, {
  recursive: true,
  filter: (arquivo) => !/LEIA-ME\.txt$/i.test(arquivo),
});

for (const pagina of PAGINAS_LEGAIS) {
  fs.copyFileSync(path.join(raiz, 'public', pagina), path.join(destino, pagina));
}

const telas = fs.readdirSync(path.join(destino, 'telas')).filter((f) => f.endsWith('.jpg'));
console.log(`Site montado em dist-site/ (${telas.length} de 12 prints na pasta telas).`);
