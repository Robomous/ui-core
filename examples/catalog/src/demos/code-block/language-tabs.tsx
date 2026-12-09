import { CodeBlock } from "@robomous/ui-core";

const variants = [
  { label: "pnpm", language: "bash", code: "pnpm add example-package" },
  { label: "npm", language: "bash", code: "npm install example-package" },
  { label: "yarn", language: "bash", code: "yarn add example-package" },
];

/** `switcher="tabs"` lays the variants out as tabs above the block, best for two to four short alternatives. */
export default function LanguageTabs() {
  return <CodeBlock variants={variants} switcher="tabs" className="w-full max-w-xl" />;
}
