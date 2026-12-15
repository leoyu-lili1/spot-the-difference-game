// 灯塔小镇找不同 · 交稿程序：把 game/ 与 screenshots/ 原样搬进输出目录，
// 再用 kit 的 buildDossier 写出 dossier.json。
// Hand-in program: mirror game/ and screenshots/ into the output directory,
// then write dossier.json with the kit's buildDossier.
import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// 输出目录：平台给 /output，本地用 MAKEFUN_OUTPUT_DIR 代替。
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
// 仓库根目录：本文件所在的目录。
const repoRoot = dirname(fileURLToPath(import.meta.url));

// 把一棵目录树原样搬过去：先清空目标里的同名旧树，再整棵复制。
// 这样两次运行写出的字节完全相同。
function mirrorTree(fromDir: string, toDir: string): void {
  if (!existsSync(fromDir)) throw new Error(`mirrorTree: missing source directory ${fromDir}`);
  if (!statSync(fromDir).isDirectory()) throw new Error(`mirrorTree: not a directory: ${fromDir}`);
  if (existsSync(toDir)) rmSync(toDir, { recursive: true, force: true });
  mkdirSync(toDir, { recursive: true });
  cpSync(fromDir, toDir, { recursive: true });
}

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  mirrorTree(join(repoRoot, 'game'), join(outDir, 'game'));
  mirrorTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const shotList = ['game', 'screenshots', 'dossier.json'];
  console.log(`handed in ${shotList.join(', ')} to ${outDir}`);
}

handIn();
