import type { ReactNode } from "react";

import { Icon } from "./Icon";

export function CheckListItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <Icon name="check" className="text-sm text-primary-strong" />
      {children}
    </li>
  );
}
