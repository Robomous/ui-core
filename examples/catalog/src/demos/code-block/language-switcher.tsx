import { CodeBlock } from "@robomous/ui-core";

const variants = [
  {
    label: "TypeScript",
    language: "ts",
    filename: "example.ts",
    code: `const greeting: string = "Hello";
console.log(greeting);`,
  },
  {
    label: "Python",
    language: "py",
    filename: "example.py",
    code: `greeting = "Hello"
print(greeting)`,
  },
  {
    label: "Shell",
    language: "bash",
    filename: "example.sh",
    code: `greeting="Hello"
echo "$greeting"`,
  },
];

/** `variants` puts a language picker in the header; each variant can carry its own filename. */
export default function LanguageSwitcher() {
  return <CodeBlock variants={variants} className="w-full max-w-xl" />;
}
