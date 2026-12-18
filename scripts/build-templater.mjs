import { mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const temporaryRoot = path.join(projectRoot, '.temp', 'templater-css');
const outputDirectory = path.join(projectRoot, 'dist', 'templater');
const outputFile = path.join(outputDirectory, 'activity.js');

const sourceStyles = {
  base: path.join(projectRoot, 'src', 'styles', 'index.css'),
  host: path.join(projectRoot, 'src', 'styles', 'obsidian-host.css'),
};

async function findCssFile(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return findCssFile(entryPath);
    return entry.isFile() && entry.name.endsWith('.css') ? [entryPath] : [];
  }));
  return files.flat();
}

async function compileStylesheet(name, entryFile) {
  const outputDirectoryForEntry = path.join(temporaryRoot, name);
  await rm(outputDirectoryForEntry, { recursive: true, force: true });

  await buildWithVite({
    configFile: path.join(projectRoot, 'vite.config.ts'),
    root: projectRoot,
    mode: 'production',
    logLevel: 'warn',
    build: {
      outDir: outputDirectoryForEntry,
      emptyOutDir: true,
      cssCodeSplit: true,
      minify: true,
      rollupOptions: {
        input: path.join(projectRoot, entryFile),
        output: {
          entryFileNames: '[name].js',
          assetFileNames: '[name][extname]',
        },
      },
    },
  });

  const cssFiles = await findCssFile(outputDirectoryForEntry);
  if (cssFiles.length !== 1) {
    throw new Error(
      `Expected exactly one compiled CSS file for ${name}, found ${cssFiles.length}.`,
    );
  }

  const css = await readFile(cssFiles[0], 'utf8');
  if (!css.trim()) {
    throw new Error(`The compiled ${name} stylesheet is empty.`);
  }

  return { path: cssFiles[0], contents: css };
}

function inlineCompiledStylesPlugin(stylesBySource) {
  return {
    name: 'inline-compiled-styles-for-templater',
    setup(build) {
      build.onResolve({ filter: /\.css\?inline$/ }, (args) => {
        const sourcePath = path.resolve(
          args.resolveDir,
          args.path.replace(/\?inline$/, ''),
        );
        const compiledStyle = stylesBySource.get(sourcePath);

        if (!compiledStyle) {
          return {
            errors: [{ text: `No compiled stylesheet registered for ${sourcePath}.` }],
          };
        }

        return { path: compiledStyle.path, namespace: 'orm-inline-css' };
      });

      build.onLoad({ filter: /.*/, namespace: 'orm-inline-css' }, async (args) => ({
        contents: await readFile(args.path, 'utf8'),
        loader: 'text',
      }));
    },
  };
}

async function main() {
  await mkdir(outputDirectory, { recursive: true });

  console.info('[templater] Compiling shared and Obsidian styles with Vite...');
  const baseStyles = await compileStylesheet('base', 'src/templater/styles/base.ts');
  const hostStyles = await compileStylesheet('obsidian-host', 'src/templater/styles/obsidian-host.ts');

  const stylesBySource = new Map([
    [sourceStyles.base, baseStyles],
    [sourceStyles.host, hostStyles],
  ]);

  console.info('[templater] Bundling the CommonJS user script with esbuild...');
  const result = await buildWithEsbuild({
    entryPoints: [path.join(projectRoot, 'src/templater/entries/activity.ts')],
    outfile: outputFile,
    absWorkingDir: projectRoot,
    bundle: true,
    platform: 'browser',
    format: 'cjs',
    target: ['chrome120'],
    conditions: ['production'],
    mainFields: ['browser', 'module', 'main'],
    packages: 'bundle',
    minify: true,
    legalComments: 'none',
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    footer: {
      // Templater expects module.exports itself to be the callable function.
      // esbuild's CJS output wraps an ESM default export in { default: fn }.
      js: 'module.exports = module.exports.default;',
    },
    plugins: [inlineCompiledStylesPlugin(stylesBySource)],
    metafile: true,
    logLevel: 'warning',
  });

  const externalImports = Object.values(result.metafile.outputs)
    .flatMap((output) => output.imports)
    .filter((item) => item.external);

  if (externalImports.length > 0) {
    const names = externalImports.map((item) => item.path).join(', ');
    throw new Error(`Templater bundle contains external imports: ${names}`);
  }

  const bundleStats = await stat(outputFile);
  const sizeInKb = (bundleStats.size / 1024).toFixed(1);
  console.info(`[templater] Generated ${path.relative(projectRoot, outputFile)} (${sizeInKb} KB).`);

  await rm(temporaryRoot, { recursive: true, force: true });
}

main().catch((error) => {
  console.error('[templater] Build failed.');
  console.error(error);
  process.exitCode = 1;
});
