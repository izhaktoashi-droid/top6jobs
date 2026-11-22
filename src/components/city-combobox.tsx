import { useState } from "react";
import { Check, ChevronsUpDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem, CommandGroup } from "@/components/ui/command";
import { ISRAEL_LOCALITIES } from "@/lib/israel-localities";
import { REGIONS } from "@/lib/israel-regions";

export function CityCombobox({ value, onChange, all = false }: { value: string; onChange: (value: string) => void; all?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-label={all ? "סינון לפי אזור או עיר" : "עיר המשרה"} aria-expanded={open} className="h-11 w-full justify-between bg-card font-normal">
          <span className="flex min-w-0 items-center gap-2"><MapPin className="text-primary" /><span className="truncate">{REGIONS.find((r) => value === `region:${r.id}`)?.label || value || (all ? "כל האזורים והערים" : "בחירת עיר / יישוב")}</span></span><ChevronsUpDown className="shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent dir="rtl" className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder={all ? "חיפוש אזור, עיר או יישוב…" : "חיפוש עיר או יישוב…"} aria-label="חיפוש עיר או יישוב" />
          <CommandList>
            <CommandEmpty>לא נמצא יישוב מתאים</CommandEmpty>
            {all && <CommandGroup heading="חיפוש לפי אזור">
              {REGIONS.map((r) => <CommandItem key={r.id} value={r.label} onSelect={() => { onChange(`region:${r.id}`); setOpen(false); }}>{r.label}{value === `region:${r.id}` && <Check className="mr-auto text-primary" />}</CommandItem>)}
              <CommandItem value="כל האזורים והערים" onSelect={() => { onChange(""); setOpen(false); }}>כל האזורים והערים</CommandItem>
            </CommandGroup>}
            <CommandGroup heading={all ? "חיפוש לפי עיר / יישוב" : undefined}>
              {ISRAEL_LOCALITIES.map((name) => <CommandItem key={name} value={name} onSelect={() => { onChange(name); setOpen(false); }}>{name}{value === name && <Check className="mr-auto text-primary" />}</CommandItem>)}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}