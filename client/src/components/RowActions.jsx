import { Link } from "react-router";
import { CaretDownIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Compact row actions menu.
 * items: { label, onClick?, to?, variant?: "default"|"destructive", separator?: boolean }[]
 */
export function RowActions({ items = [], label = "Actions", align = "end" }) {
  const visible = items.filter(Boolean);
  if (visible.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button size="sm" variant="outline" className="gap-1" />}
      >
        {label}
        <CaretDownIcon className="size-3.5 opacity-70" weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-40">
        {visible.map((item, index) => {
          if (item.separator) {
            return <DropdownMenuSeparator key={`sep-${index}`} />;
          }

          const key = `${item.label}-${index}`;
          if (item.to) {
            return (
              <DropdownMenuItem key={key} render={<Link to={item.to} />}>
                {item.label}
              </DropdownMenuItem>
            );
          }

          return (
            <DropdownMenuItem
              key={key}
              variant={item.variant === "destructive" ? "destructive" : "default"}
              onClick={item.onClick}
            >
              {item.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
