/**
 * The API tables of the docs, read from the components' source.
 *
 * For every `src/components/<slug>.tsx`, each exported PascalCase function is a
 * part with a table of the props it declares itself: the keys of a `cva`
 * variants object (with `defaultVariants` or the destructuring default), the
 * members of an inline `{ … }` type, and any inherited prop the component
 * gives a default to. Everything else it accepts is named in `extends`.
 *
 * Beside the tables, each component and part records facts an agent needs and a
 * reader would otherwise dig out of the source: its JSDoc, its `cva` variants as
 * lists, the `data-slot` values it renders, the behaviour libraries and the
 * Robomous components the file builds on, its exported types, the
 * controlled/uncontrolled props it accepts, and whether it takes `asChild`.
 * Every one is read from the source; a field the source does not state is left
 * empty rather than guessed.
 *
 * Output: `src/generated/api/<slug>.json`, gitignored, written before `astro dev`
 * and by `docs:check`. The same source gives byte-identical output, so nothing
 * here records when it ran. `tests/docs/api-extractor.test.ts` holds the shape.
 *
 * Runs under Node's type stripping (`node scripts/extract-api.ts`), so only
 * erasable syntax is used here: no enums, no parameter properties.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

export interface ApiProp {
  name: string;
  type: string;
  default: string;
  required: boolean;
  description: string;
}

/** A `cva` variant axis: its values in declaration order, and the default if one is set. */
export interface ApiVariant {
  name: string;
  values: string[];
  default: string;
}

/**
 * A prop the part accepts both ways: `prop` controlled, `defaultProp`
 * uncontrolled (empty when the part has none), `onChange` its callback.
 */
export interface ApiStateProp {
  prop: string;
  defaultProp: string;
  onChange: string;
}

export interface ApiPart {
  name: string;
  /** The JSDoc on the part's declaration. */
  description: string;
  extends: string[];
  props: ApiProp[];
  variants: ApiVariant[];
  /** Every literal `data-slot` the part renders into the page, in source order. */
  dataSlots: string[];
  /**
   * The `data-slot`s the part writes that never reach the page, because the part is tagged
   * `@virtual` in its JSDoc: a Radix or Base UI root, portal or provider renders no element, so
   * the attribute has nothing to sit on. Kept in the source (every part names its slot, and a
   * primitive that starts rendering one needs no edit here) but not listed as something a
   * selector can match.
   */
  virtualSlots: string[];
  state: ApiStateProp[];
  asChild: boolean;
}

export interface ComponentApi {
  slug: string;
  source: string;
  /** A `/** … *\/` comment ahead of the file's imports. No component file has one yet. */
  description: string;
  parts: ApiPart[];
  helpers: string[];
  /** Exported types and interfaces. They are also listed in `helpers`, which the docs render. */
  types: string[];
  /**
   * The behaviour libraries the file imports at runtime: `radix-ui/<Primitive>`,
   * `@base-ui/react/<entry>`, `cmdk`, `vaul`, `sonner`, `@ui-sdk/…`, `@tanstack/react-table`.
   */
  foundation: string[];
  /** The Robomous components the file imports, by their primary part's name. */
  composes: string[];
}

/**
 * What `className` does on every part: AGENTS.md has each part merge it last through `cn`. Used when
 * the source does not describe the prop itself, so the table never shows a dash for it.
 */
const CLASS_NAME_DESCRIPTION = "Classes added to the part, merged after its own through `cn`.";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..", "..");
const OUT = path.join(HERE, "..", "src", "generated", "api");

/** Every component file's API, in file-name order. */
export function extractAll(repo: string = REPO): ComponentApi[] {
  const configPath = path.join(repo, "tsconfig.json");
  const parsed = ts.getParsedCommandLineOfConfigFile(
    configPath,
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(diagnostic) {
        throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
      },
    },
  );
  if (!parsed) throw new Error(`Could not read ${configPath}`);
  const dir = path.join(repo, "src", "components");
  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".tsx"))
    .sort()
    .map((file) => path.join(dir, file));
  const program = ts.createProgram(files, { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();
  const apis = files.map((file) => {
    const sourceFile = program.getSourceFile(file);
    if (!sourceFile) throw new Error(`Program lost ${file}`);
    return extractFile(sourceFile, checker);
  });
  // `composes` names a component by its primary part, which is only known once
  // every file has been read.
  const primary = new Map(apis.map((api) => [api.slug, api.parts[0]?.name ?? api.slug]));
  for (const api of apis) api.composes = api.composes.map((slug) => primary.get(slug) ?? slug);
  return apis;
}

/** Writes one JSON per component plus an index, replacing what was there. */
export function writeAll(apis: ComponentApi[], out: string = OUT): void {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const api of apis) {
    fs.writeFileSync(path.join(out, `${api.slug}.json`), JSON.stringify(api, null, 2) + "\n");
  }
  const index = {
    components: apis.map((api) => api.slug),
    exportsCovered: apis.flatMap((api) => [...api.parts.map((part) => part.name), ...api.helpers]),
  };
  fs.writeFileSync(path.join(out, "index.json"), JSON.stringify(index, null, 2) + "\n");
}

function extractFile(sourceFile: ts.SourceFile, checker: ts.TypeChecker): ComponentApi {
  const slug = path.basename(sourceFile.fileName, ".tsx");
  const parts: ApiPart[] = [];
  const helpers: string[] = [];
  const types = exportedTypeNames(sourceFile);
  for (const name of exportedNames(sourceFile)) {
    const fn = functionDeclaration(sourceFile, name);
    if (fn && /^[A-Z]/.test(name)) parts.push(extractPart(name, fn, sourceFile, checker));
    else helpers.push(name);
  }
  const { foundation, composes } = imports(sourceFile);
  return {
    slug,
    source: `src/components/${slug}.tsx`,
    description: fileDescription(sourceFile),
    parts,
    helpers,
    types,
    foundation,
    composes,
  };
}

/** `export type { … }`, `export interface`, `export type X =` — names only a type carries. */
function exportedTypeNames(sourceFile: ts.SourceFile): string[] {
  const names: string[] = [];
  for (const statement of sourceFile.statements) {
    if (ts.isExportDeclaration(statement) && statement.exportClause) {
      if (!ts.isNamedExports(statement.exportClause)) continue;
      for (const element of statement.exportClause.elements) {
        if (statement.isTypeOnly || element.isTypeOnly) names.push(element.name.text);
      }
    } else if (
      (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) &&
      hasExportModifier(statement)
    ) {
      names.push(statement.name.text);
    }
  }
  return names;
}

/** A JSDoc block ahead of the file's first import or directive, as opposed to one on a part. */
function fileDescription(sourceFile: ts.SourceFile): string {
  const first = sourceFile.statements[0];
  if (!first || !(ts.isImportDeclaration(first) || ts.isExpressionStatement(first))) return "";
  const text = sourceFile.getFullText();
  const ranges = ts.getLeadingCommentRanges(text, first.getFullStart()) ?? [];
  const doc = ranges.find((range) => text.slice(range.pos, range.pos + 3) === "/**");
  if (!doc) return "";
  return text
    .slice(doc.pos + 3, doc.end - 2)
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

const BEHAVIOUR_PACKAGES = [
  "@base-ui/react",
  "cmdk",
  "vaul",
  "sonner",
  "@ui-sdk/core",
  "@ui-sdk/react",
  "@tanstack/react-table",
];

/** The behaviour libraries and the sibling components a file imports at runtime. */
function imports(sourceFile: ts.SourceFile): { foundation: string[]; composes: string[] } {
  const foundation: string[] = [];
  const composes: string[] = [];
  const add = (list: string[], value: string) => {
    if (!list.includes(value)) list.push(value);
  };
  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier))
      continue;
    const clause = statement.importClause;
    if (!clause || clause.isTypeOnly) continue;
    const from = statement.moduleSpecifier.text;
    if (from === "radix-ui") {
      const bindings = clause.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const element of bindings.elements) {
          if (!element.isTypeOnly)
            add(foundation, `radix-ui/${(element.propertyName ?? element.name).text}`);
        }
      }
    } else if (BEHAVIOUR_PACKAGES.some((pkg) => from === pkg || from.startsWith(`${pkg}/`))) {
      add(foundation, from);
    } else if (/^\.\/[a-z-]+\.js$/.test(from)) {
      add(composes, from.slice(2, -3));
    } else if (from.startsWith("@/components/")) {
      add(composes, from.slice("@/components/".length).replace(/\.js$/, ""));
    }
  }
  return { foundation, composes };
}

/** Names in `export { … }` lists and on `export function` / `export const`, in order. */
function exportedNames(sourceFile: ts.SourceFile): string[] {
  const names: string[] = [];
  for (const statement of sourceFile.statements) {
    if (ts.isExportDeclaration(statement) && statement.exportClause) {
      if (ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) names.push(element.name.text);
      }
    } else if (hasExportModifier(statement)) {
      if (ts.isFunctionDeclaration(statement) && statement.name) names.push(statement.name.text);
      if (ts.isVariableStatement(statement)) {
        for (const declaration of statement.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name)) names.push(declaration.name.text);
        }
      }
    }
  }
  return names;
}

function hasExportModifier(node: ts.Node): boolean {
  return (
    ts.canHaveModifiers(node) &&
    (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
  );
}

type FunctionLike = ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression;

/** The function a name is declared as, whether `function X` or `const X = (…) =>`. */
function functionDeclaration(sourceFile: ts.SourceFile, name: string): FunctionLike | undefined {
  for (const statement of sourceFile.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === name) return statement;
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name) || declaration.name.text !== name) continue;
        const init = declaration.initializer;
        if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) return init;
      }
    }
  }
  return undefined;
}

function extractPart(
  name: string,
  fn: FunctionLike,
  sourceFile: ts.SourceFile,
  checker: ts.TypeChecker,
): ApiPart {
  const declaration = ts.isFunctionDeclaration(fn) ? fn : fn.parent.parent.parent;
  const description = docComment(declaration);
  const written = slotsRendered(fn, sourceFile);
  const virtual = ts.getJSDocTags(declaration).some((tag) => tag.tagName.text === "virtual");
  const dataSlots = virtual ? [] : written;
  const virtualSlots = virtual ? written : [];
  const param = fn.parameters[0];
  if (!param) {
    return {
      name,
      description,
      extends: [],
      props: [],
      variants: [],
      dataSlots,
      virtualSlots,
      state: [],
      asChild: false,
    };
  }

  const defaults = bindingDefaults(param, sourceFile);
  const props: ApiProp[] = [];
  const variants: ApiVariant[] = [];
  const extended: string[] = [];
  const seen = new Set<string>(["children"]);
  const add = (prop: ApiProp) => {
    if (seen.has(prop.name)) return;
    seen.add(prop.name);
    props.push(
      prop.name === "className" && !prop.description
        ? { ...prop, description: CLASS_NAME_DESCRIPTION }
        : prop,
    );
  };

  /**
   * One member of the props type. A local `type XProps = { … } & …` stays named in `extends`, as
   * the part's base, and what it declares itself (its type literals and `VariantProps`) is read
   * too, so those props get rows; what it extends from a library is already named by the alias.
   */
  const visit = (member: ts.TypeNode, viaLocalType: boolean) => {
    const local = localTypeAlias(member, sourceFile, checker);
    if (local) {
      extended.push(text(member, sourceFile));
      for (const inner of flattenType(local.type)) visit(inner, true);
      return;
    }
    if (ts.isTypeReferenceNode(member) && member.typeName.getText(sourceFile) === "VariantProps") {
      for (const prop of variantProps(member, defaults, sourceFile, checker)) {
        add(prop);
        variants.push({
          name: prop.name,
          values: prop.type
            ? prop.type.split(" | ").map((value) => JSON.parse(value) as string)
            : [],
          default: prop.default.replace(/^"(.*)"$/, "$1"),
        });
      }
    } else if (ts.isTypeLiteralNode(member)) {
      for (const signature of member.members) {
        if (!ts.isPropertySignature(signature) || !signature.type) continue;
        const propName = signature.name.getText(sourceFile);
        add({
          name: propName,
          type: text(signature.type, sourceFile),
          default: defaults.get(propName) ?? "",
          required: signature.questionToken === undefined && !defaults.has(propName),
          description: docComment(signature),
        });
      }
    } else if (!viaLocalType) {
      extended.push(text(member, sourceFile));
    }
  };
  for (const member of flattenType(param.type)) visit(member, false);

  // A default on a prop the component inherits documents it as well as a
  // declaration would: Tabs' `orientation`, Separator's `decorative`.
  const paramType = checker.getTypeAtLocation(param);
  for (const [propName, value] of defaults) {
    if (seen.has(propName) || propName === "className") continue;
    const symbol = paramType.getProperty(propName);
    if (!symbol) continue;
    const propType = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, param));
    add({
      name: propName,
      type: checker.typeToString(propType, param, ts.TypeFormatFlags.NoTruncation),
      default: value,
      required: false,
      description: symbolDoc(symbol, checker),
    });
  }

  if (!seen.has("className") && paramType.getProperty("className")) {
    add({
      name: "className",
      type: "string",
      default: "",
      required: false,
      description: CLASS_NAME_DESCRIPTION,
    });
  }
  return {
    name,
    description,
    extends: extended,
    props,
    variants,
    dataSlots,
    virtualSlots,
    state: stateProps(paramType, checker),
    asChild: Boolean(paramType.getProperty("asChild")),
  };
}

/** `value`/`defaultValue`/`onValueChange` and every other prop that comes with an `on<Prop>Change`. */
function stateProps(type: ts.Type, checker: ts.TypeChecker): ApiStateProp[] {
  const names = new Set(checker.getPropertiesOfType(type).map((symbol) => symbol.name));
  const state: ApiStateProp[] = [];
  for (const prop of [...names].sort()) {
    const capital = prop[0]!.toUpperCase() + prop.slice(1);
    const onChange = `on${capital}Change`;
    if (!names.has(onChange)) continue;
    const defaultProp = names.has(`default${capital}`) ? `default${capital}` : "";
    state.push({ prop, defaultProp, onChange });
  }
  return state;
}

/** The literal `data-slot` values a part's JSX writes, including both arms of a conditional. */
function slotsRendered(fn: FunctionLike, sourceFile: ts.SourceFile): string[] {
  const slots: string[] = [];
  const literals = (node: ts.Expression): string[] => {
    if (ts.isStringLiteralLike(node)) return [node.text];
    if (ts.isParenthesizedExpression(node)) return literals(node.expression);
    if (ts.isConditionalExpression(node))
      return [...literals(node.whenTrue), ...literals(node.whenFalse)];
    return [];
  };
  const visit = (node: ts.Node) => {
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(sourceFile) === "data-slot" &&
      node.initializer
    ) {
      const values = ts.isStringLiteral(node.initializer)
        ? [node.initializer.text]
        : ts.isJsxExpression(node.initializer) && node.initializer.expression
          ? literals(node.initializer.expression)
          : [];
      for (const value of values) if (!slots.includes(value)) slots.push(value);
    }
    ts.forEachChild(node, visit);
  };
  if (fn.body) visit(fn.body);
  return slots;
}

/** `{ side = "right", open: openProp, …rest }` → side → `"right"`. */
function bindingDefaults(param: ts.ParameterDeclaration, sourceFile: ts.SourceFile) {
  const defaults = new Map<string, string>();
  if (!ts.isObjectBindingPattern(param.name)) return defaults;
  for (const element of param.name.elements) {
    if (element.dotDotDotToken || !element.initializer) continue;
    const key = element.propertyName ?? element.name;
    defaults.set(key.getText(sourceFile), text(element.initializer, sourceFile));
  }
  return defaults;
}

function flattenType(type: ts.TypeNode | undefined): ts.TypeNode[] {
  if (!type) return [];
  if (ts.isParenthesizedTypeNode(type)) return flattenType(type.type);
  if (ts.isIntersectionTypeNode(type)) return type.types.flatMap((t) => flattenType(t));
  return [type];
}

/** The `type X = …` a reference names, when it is declared in this file and takes no parameters. */
function localTypeAlias(
  type: ts.TypeNode,
  sourceFile: ts.SourceFile,
  checker: ts.TypeChecker,
): ts.TypeAliasDeclaration | undefined {
  if (!ts.isTypeReferenceNode(type) || type.typeArguments) return undefined;
  const declaration = checker.getSymbolAtLocation(type.typeName)?.declarations?.[0];
  return declaration &&
    ts.isTypeAliasDeclaration(declaration) &&
    !declaration.typeParameters &&
    declaration.getSourceFile() === sourceFile
    ? declaration
    : undefined;
}

/** The variant keys of the `cva(…)` call a `VariantProps<typeof x>` points at. */
function variantProps(
  reference: ts.TypeReferenceNode,
  defaults: Map<string, string>,
  sourceFile: ts.SourceFile,
  checker: ts.TypeChecker,
): ApiProp[] {
  const argument = reference.typeArguments?.[0];
  if (!argument || !ts.isTypeQueryNode(argument)) return [];
  let symbol = checker.getSymbolAtLocation(argument.exprName);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const declaration = symbol?.valueDeclaration;
  if (!declaration || !ts.isVariableDeclaration(declaration)) return [];
  const call = declaration.initializer;
  if (!call || !ts.isCallExpression(call)) return [];
  const config = call.arguments[1];
  if (!config || !ts.isObjectLiteralExpression(config)) return [];
  const declaredIn = declaration.getSourceFile();

  const variants = objectProperty(config, "variants");
  const defaultVariants = objectProperty(config, "defaultVariants");
  if (!variants) return [];
  const props: ApiProp[] = [];
  for (const property of variants.properties) {
    if (!ts.isPropertyAssignment(property) || !ts.isObjectLiteralExpression(property.initializer)) {
      continue;
    }
    const key = propertyKey(property, declaredIn);
    const values = property.initializer.properties
      .filter(ts.isPropertyAssignment)
      .map((value) => JSON.stringify(propertyKey(value, declaredIn)));
    const fromCva = defaultVariants?.properties.find(
      (p): p is ts.PropertyAssignment =>
        ts.isPropertyAssignment(p) && propertyKey(p, declaredIn) === key,
    );
    props.push({
      name: key,
      type: values.join(" | "),
      default: fromCva ? text(fromCva.initializer, declaredIn) : (defaults.get(key) ?? ""),
      required: false,
      // The JSDoc on the axis in the `variants` object: `/** … */ size: { … }`.
      description: docComment(property),
    });
  }
  // The same props a call site reads from `VariantProps`, wherever the cva lives.
  void sourceFile;
  return props;
}

function objectProperty(object: ts.ObjectLiteralExpression, name: string) {
  const property = object.properties.find(
    (p) => ts.isPropertyAssignment(p) && propertyKey(p, object.getSourceFile()) === name,
  );
  if (
    property &&
    ts.isPropertyAssignment(property) &&
    ts.isObjectLiteralExpression(property.initializer)
  ) {
    return property.initializer;
  }
  return undefined;
}

/** `default:` and `"icon-xs":` both name a key; the quotes are not part of it. */
function propertyKey(property: ts.PropertyAssignment, sourceFile: ts.SourceFile): string {
  const name = property.name;
  if (ts.isStringLiteral(name) || ts.isIdentifier(name) || ts.isNumericLiteral(name))
    return name.text;
  return name.getText(sourceFile);
}

function docComment(node: ts.Node | undefined): string {
  if (!node) return "";
  return ts
    .getJSDocCommentsAndTags(node)
    .filter(ts.isJSDoc)
    .map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The documentation of a prop the part inherits, wherever the library wrote it: TypeScript follows
 * a `Pick`, a mapped type and a merged declaration to the comment, which a lookup on the one
 * declaration does not.
 */
function symbolDoc(symbol: ts.Symbol, checker: ts.TypeChecker): string {
  return ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .replace(/\s+/g, " ")
    .trim();
}

function text(node: ts.Node, sourceFile: ts.SourceFile): string {
  return node.getText(sourceFile).replace(/\s+/g, " ").trim();
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const apis = extractAll();
  writeAll(apis);
  const parts = apis.reduce((sum, api) => sum + api.parts.length, 0);
  console.log(
    `API extracted: ${apis.length} components, ${parts} parts → ${path.relative(process.cwd(), OUT)}`,
  );
}
