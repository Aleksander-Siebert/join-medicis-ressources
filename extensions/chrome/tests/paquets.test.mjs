import { test } from "node:test";
import assert from "node:assert/strict";
import { paquetsInstalles } from "../src/lib/paquets.js";

const noms = (liste) => liste.map((p) => `${p.registre}:${p.nom}`);

test("paquets : fichiers de dépendances (requirements, package.json, pyproject)", () => {
  const r = paquetsInstalles([
    { chemin: "requirements.txt", texte: "# outils\nrequests>=2.31\nbeautifulsoup4[lxml]==4.12  # analyse\n-r autres.txt\n-e ./local\nhttps://exemple.com/x.whl\n" },
    { chemin: "scripts/package.json", texte: JSON.stringify({ dependencies: { "@remotion/cli": "^4", chalk: "5" }, devDependencies: { vitest: "1" } }) },
    { chemin: "pyproject.toml", texte: "[project]\nname = \"x\"\ndependencies = [\n  \"httpx>=0.27\",\n  'pydantic',\n]\n" },
  ]);
  assert.deepEqual(noms(r), ["npm:@remotion/cli", "npm:chalk", "npm:vitest", "PyPI:beautifulsoup4", "PyPI:httpx", "PyPI:pydantic", "PyPI:requests"]);
  assert.equal(r.find((p) => p.nom === "requests").lien, "https://pypi.org/project/requests/");
  assert.equal(r.find((p) => p.nom === "@remotion/cli").lien, "https://www.npmjs.com/package/@remotion/cli");
});

test("paquets : commandes dans les scripts et les textes", () => {
  const r = paquetsInstalles([
    { chemin: "SKILL.md", texte: "Installe d'abord : `pip install pandas openpyxl==3.1` puis `npx -y hyperframes@latest render`.\n" },
    { chemin: "scripts/setup.sh", texte: "python3 -m pip install --upgrade pip\nuv pip install -r requirements.txt\nnpm install --save-dev typescript @types/node\nyarn add left-pad\n" },
    { chemin: "scripts/a.py", texte: "subprocess.run(['pip', 'install', 'x'])\nos.system('pip install colorama')\n" },
  ]);
  assert.deepEqual(noms(r), ["npm:@types/node", "npm:hyperframes", "npm:left-pad", "npm:typescript", "PyPI:colorama", "PyPI:openpyxl", "PyPI:pandas", "PyPI:pip"]);
});

test("paquets : doublons, chemins, options et noms douteux écartés", () => {
  const r = paquetsInstalles([
    { chemin: "a.md", texte: "pip install Requests\npip install requests\npip install ./mon-paquet\npip install git+https://github.com/o/r\nnpm i ../lib\n" },
    { chemin: "b.md", texte: "pip install $PAQUET\nnpm install --registry https://exemple.com/ x\n" },
    { chemin: "package.json", texte: "{ illisible" },
  ]);
  assert.deepEqual(noms(r), ["npm:x", "PyPI:Requests"]);
  assert.deepEqual(paquetsInstalles([{ chemin: "SKILL.md", texte: "Aucun paquet ici." }]), []);
});
