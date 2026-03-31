import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";
import logoIcon from "@/assets/logo-icon.png";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg group-[.toaster]:flex group-[.toaster]:items-start group-[.toaster]:gap-3",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      icons={{
        success: <img src={logoIcon} alt="CureVia" className="h-6 w-6 flex-shrink-0" />,
        error: <img src={logoIcon} alt="CureVia" className="h-6 w-6 flex-shrink-0" />,
        warning: <img src={logoIcon} alt="CureVia" className="h-6 w-6 flex-shrink-0" />,
        info: <img src={logoIcon} alt="CureVia" className="h-6 w-6 flex-shrink-0" />,
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
