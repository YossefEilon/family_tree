import type { ReactNode } from "react";
import FamilyTreeApp from "../family-tree-app";

export default function TreeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <FamilyTreeApp />
      {children}
    </>
  );
}
