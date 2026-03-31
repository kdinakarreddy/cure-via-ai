import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { ChevronDown, LucideIcon, MinusIcon, PlusIcon } from "lucide-react";

export interface CollapsibleItem {
  id: string;
  title: string;
  content: string;
}

export interface AccordionMultiLevelItem {
  id: string;
  title: string;
  icon: LucideIcon;
  textColor?: string;
  bgColor?: string;
  collapsibles: CollapsibleItem[];
}

interface AccordionMultiLevelProps {
  items: AccordionMultiLevelItem[];
  className?: string;
  type?: "single" | "multiple";
  defaultValue?: string | string[];
}

const AccordionMultiLevelDemo = ({
  items,
  className,
  type = "single",
  defaultValue,
}: AccordionMultiLevelProps) => (
  <div className={cn("w-full max-w-lg mx-auto", className)}>
    <Accordion
      type={type as any}
      collapsible={type === "single" ? true : undefined}
      defaultValue={defaultValue as any}
      className="w-full space-y-2"
    >
      {items.map((item) => (
        <AccordionItem
          key={item.id}
          value={item.id}
          className="border border-border/60 rounded-lg overflow-hidden"
        >
          <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50 [&[data-state=open]>div>.chevron]:rotate-180">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-md",
                    item.bgColor || "bg-primary/10"
                  )}
                >
                  <item.icon
                    className={cn("w-4 h-4", item.textColor || "text-primary")}
                  />
                </div>
                <span className="text-sm font-medium">{item.title}</span>
              </div>
              <div className="flex items-center gap-1">
                <ChevronDown className="chevron w-4 h-4 text-muted-foreground transition-transform duration-200" />
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-3 pt-0">
            {item.collapsibles.map((collapsible) => (
              <Collapsible key={collapsible.id} className="mt-2">
                <CollapsibleTrigger className="flex items-center gap-2 w-full text-left text-sm py-2 px-3 rounded-md hover:bg-muted/50 group">
                  <PlusIcon className="w-3.5 h-3.5 text-muted-foreground group-data-[state=open]:hidden" />
                  <MinusIcon className="w-3.5 h-3.5 text-muted-foreground hidden group-data-[state=open]:block" />
                  <span className="font-medium">{collapsible.title}</span>
                </CollapsibleTrigger>
                <CollapsibleContent className="pl-8 pr-3 py-2 text-sm text-muted-foreground">
                  {collapsible.content}
                </CollapsibleContent>
              </Collapsible>
            ))}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </div>
);

export default AccordionMultiLevelDemo;
