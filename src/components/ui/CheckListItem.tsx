import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

interface CheckListItemProps {
  children: ReactNode;
  /** Color del tilde; por defecto el naranja oscuro pensado para fondos claros. */
  iconClassName?: string;
}

export function CheckListItem({ children, iconClassName = "text-primary-strong" }: CheckListItemProps) {
  return (
    <li className="flex items-center gap-1.5">
      <Icon name="check" className={cn("text-sm", iconClassName)} />
      {children}
    </li>
  );
}
