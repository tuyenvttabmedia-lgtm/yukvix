import { Button } from "@/components/ui/button";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="container flex items-center justify-center py-20 md:py-28">
      <div className="w-full max-w-lg text-center">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
        </div>

        <h1
          className="text-5xl md:text-6xl font-bold text-foreground mb-2"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          404
        </h1>

        <h2 className="text-xl font-semibold text-foreground mb-4">
          {t("notFound.title")}
        </h2>

        <p className="text-muted-foreground mb-8 leading-relaxed">
          {t("notFound.description")}
        </p>

        <Button onClick={handleGoHome} className="gap-2">
          <Home className="w-4 h-4" />
          {t("notFound.goHome")}
        </Button>
      </div>
    </div>
  );
}
