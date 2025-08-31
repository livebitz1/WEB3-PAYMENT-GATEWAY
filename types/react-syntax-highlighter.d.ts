declare module "react-syntax-highlighter" {
  import { Component } from "react";

  export interface SyntaxHighlighterProps {
    language?: string;
    style?: { [key: string]: React.CSSProperties };
    children?: string;
    className?: string;
  }

  export class Prism extends Component<SyntaxHighlighterProps> {}
}

declare module "react-syntax-highlighter/dist/esm/styles/prism" {
  export const vscDarkPlus: { [key: string]: React.CSSProperties };
}
