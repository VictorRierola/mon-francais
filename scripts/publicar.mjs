// Valida, compila y publica la web en GitHub Pages: dist-pages/ pasa a la rama gh-pages. Uso: npm run publicar
import { execFileSync as run } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), index = path.join(root, ".git", "index-pages");
const show = { cwd: root, stdio: "inherit" };
run(process.execPath, ["scripts/correr.mjs", "scripts/validar.mjs"], show);
if (!fs.existsSync(path.join(root, "audio/packs/indice.bin"))) throw new Error("Faltan las grabaciones en audio/packs: ejecuta npm run audio.");
run(process.execPath, ["scripts/build-web.mjs", "--paginas"], show);
fs.writeFileSync(path.join(root, "dist-pages/.nojekyll"), "");
// Un índice aparte: la copia de trabajo y la rama actual quedan como están.
const git = (...a) => run("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1e8, env: { ...process.env, GIT_INDEX_FILE: index } }).trim();
fs.rmSync(index, { force: true });
git("--work-tree=dist-pages", "add", "-A", "-f", ".");
const tree = git("write-tree"), old = git("ls-remote", "origin", "refs/heads/gh-pages").split("\t")[0];
if (old) git("fetch", "-q", "origin", "gh-pages");
const commit = git("commit-tree", tree, ...(old ? ["-p", old] : []), "-m", `Web publicada desde ${git("rev-parse", "--short", "HEAD")}`);
fs.rmSync(index, { force: true });
run("git", ["-c", "http.postBuffer=157286400", "push", "origin", `${commit}:refs/heads/gh-pages`], show);
