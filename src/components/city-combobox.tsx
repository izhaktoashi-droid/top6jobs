import { useState } from "react";
import { Check, ChevronsUpDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem } from "@/components/ui/command";
import { ISRAEL_LOCALITIES } from "@/lib/israel-localities";

export function CityCombobox({ value, onChange, all = false }: { value: string; onChange: (value: string) => void; all?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-label={all ? "סינון לפי עיר" : "עיר המשרה"} aria-expanded={open} className="h-11 w-full justify-between bg-card font-normal">
          <span className="flex min-w-0 items-center gap-2"><MapPin className="text-primary" /><span className="truncate">{value || (all ? "כל הערים" : "בחירת עיר / יישוב")}</span></span><ChevronsUpDown className="shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent dir="rtl" className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="חיפוש עיר או יישוב…" aria-label="חיפוש עיר או יישוב" />
          <CommandList>
            <CommandEmpty>לא נמצא יישוב מתאים</CommandEmpty>
            {all && <CommandItem value="כל הערים" onSelect={() => { onChange(""); setOpen(false); }}>כל הערים</CommandItem>}
            {ISRAEL_LOCALITIES.map((name) => <CommandItem key={name} value={name} onSelect={() => { onChange(name); setOpen(false); }}>{name}{value === name && <Check className="mr-auto text-primary" />}</CommandItem>)}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}