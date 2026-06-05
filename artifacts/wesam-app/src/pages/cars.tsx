import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  CarFront, Search, Warehouse, AlertTriangle,
  ChevronRight, Loader2, X
} from "lucide-react";
import { SiHonda, SiToyota, SiMazda, SiNissan } from "react-icons/si";
import { useGetBrands, useGetParts, getGetPartsQueryKey } from "@workspace/api-client-react";

const BRAND_TILE = "bg-card text-card-foreground border-border/50 hover:border-secondary/60";

function BrandIcon({ slug, logoUrl, className }: { slug: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    return <img src={logoUrl} alt={slug} className={className ?? "h-10 w-10 object-contain"} />;
  }
  const props = { className: className ?? "h-10 w-10" };
  if (slug === "honda") return <SiHonda {...props} />;
  if (slug === "toyota") return <SiToyota {...props} />;
  if (slug === "mazda") return <SiMazda {...props} />;
  if (slug === "nissan") return <SiNissan {...props} />;
  return <span className="text-2xl font-black leading-none">{slug.slice(0, 3).toUpperCase()}</span>;
}

const SEARCH_EXAMPLES = [
  "فلتر زيت هوندا اكورد...",
  "شمعات احتراق تويوتا 2019...",
  "تيل فرامل مازدا CX-5...",
  "A0001234567...",
  "مضخة ماء نيسان باترول...",
  "حساس أكسجين سوزوكي...",
];

function useAnimatedPlaceholder() {
  const [placeholder, setPlaceholder] = useState("");
  const [exIdx, setExIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const current = SEARCH_EXAMPLES[exIdx];
    if (paused) {
      timerRef.current = window.setTimeout(() => { setPaused(false); setDeleting(true); }, 1600);
      return () => {
        if (timerRef.current !== null) clearTimeout(timerRef.current);
      };
    }
    if (!deleting) {
      if (charIdx < current.length) {
        timerRef.current = window.setTimeout(() => {
          setPlaceholder(current.slice(0, charIdx + 1));
          setCharIdx((c) => c + 1);
        }, 60);
      } else {
        setPaused(true);
      }
    } else {
      if (charIdx > 0) {
        timerRef.current = window.setTimeout(() => {
          setPlaceholder(current.slice(0, charIdx - 1));
          setCharIdx((c) => c - 1);
        }, 35);
      } else {
        setDeleting(false);
        setExIdx((i) => (i + 1) % SEARCH_EXAMPLES.length);
      }
    }
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [charIdx, deleting, paused, exIdx]);

  return placeholder;
}

const CATEGORIES = [
  { label: "الكل", value: "" },
  { label: "محرك", value: "محرك" },
  { label: "تبريد", value: "تبريد" },
  { label: "مصابيح", value: "مصابيح" },
  { label: "هيكل", value: "هيكل" },
  { label: "تعليق", value: "تعليق" },
  { label: "كهرباء", value: "كهرباء" },
  { label: "تكييف", value: "تكييف" },
];

export default function Cars() {
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const animatedPlaceholder = useAnimatedPlaceholder();

  const { data: brands, isLoading: brandsLoading } = useGetBrands();
  const partsParams = {
    brandId: selectedBrandId ?? undefined,
    search: search || undefined,
    category: category || undefined,
  };
  const { data: parts, isLoading: partsLoading } = useGetParts(
    partsParams,
    { query: { queryKey: getGetPartsQueryKey(partsParams) } }
  );

  const selectedBrand = brands?.find((b) => b.id === selectedBrandId);

  const clearFilters = () => {
    setSearch("");
    setSearchInput("");
    setSelectedBrandId(null);
    setCategory("");
  };

  return (
    <div className="flex flex-col gap-8 pb-12 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
          <CarFront className="h-8 w-8 text-secondary" />
          قطع غيار السيارات
        </h1>
        <p className="text-muted-foreground">ابحث عن قطع الغيار حسب ماركة السيارة أو رقم القطعة</p>
      </div>

      {brandsLoading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {brands?.map((brand) => {
            const isActive = selectedBrandId === brand.id;
            return (
              <button
                key={brand.id}
                onClick={() => setSelectedBrandId(isActive ? null : brand.id)}
                data-testid={`brand-tile-${brand.slug}`}
                className={`relative rounded-xl border-2 p-5 flex flex-col items-center gap-3 cursor-pointer transition-all duration-200 hover:shadow-md ${BRAND_TILE} ${isActive ? "ring-2 ring-secondary/50 shadow-md border-secondary/60" : ""}`}
              >
                {isActive && <span className="absolute top-2 left-2 h-2.5 w-2.5 bg-secondary rounded-full" />}
                <BrandIcon slug={brand.slug} logoUrl={brand.logoUrl} />
                <span className="text-sm font-bold">{brand.name}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
          <Input
            value={searchInput}
            onChange={(e) => { setSearchInput(e.target.value); setSearch(e.target.value); }}
            placeholder={animatedPlaceholder}
            className="pr-11 h-12 text-base"
            data-testid="input-parts-search"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              category === cat.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted text-muted-foreground border-border hover:border-primary/40"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {selectedBrand && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <button onClick={() => setSelectedBrandId(null)} className="hover:text-primary transition-colors">
            جميع الماركات
          </button>
          <ChevronRight className="h-4 w-4 rotate-180" />
          <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-muted">
            {selectedBrand.name}
          </span>
          {parts && <span>({parts.length} قطعة)</span>}
        </div>
      )}

      {parts?.some((p) => p.isSimilar) && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>القطع ذات الإطار الأحمر مشابهة (بديل) — تحقق من رقم OEM والسنة بعناية</span>
        </div>
      )}

      {partsLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : parts && parts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {parts.map((part) => (
              <Card
                key={part.id}
                data-testid={`card-part-${part.id}`}
                className={`overflow-hidden transition-shadow hover:shadow-md ${
                  part.isSimilar
                    ? "border-2 border-red-400 dark:border-red-600"
                    : "border-border/50"
                }`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="font-bold text-card-foreground text-lg leading-snug flex-1">
                      {part.nameAr}
                    </h3>
                    {part.isSimilar && (
                      <Badge variant="destructive" className="shrink-0 text-xs gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        مشابه
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div
                      className="font-mono text-sm font-bold text-secondary bg-secondary/10 rounded px-2 py-1 inline-block"
                      dir="ltr"
                    >
                      {part.oemCode}
                    </div>
                    {parseFloat(String(part.price)) > 0 && (
                      <span className="text-sm font-bold text-primary whitespace-nowrap">
                        {parseFloat(String(part.price)).toFixed(2)} ر.س
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CarFront className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                      <span>{part.models}</span>
                      {part.years && part.years !== "عام" && (
                        <span className="text-xs bg-muted px-1.5 py-0.5 rounded">{part.years}</span>
                      )}
                    </div>
                    {part.warehouseLocation && (
                      <div className="flex items-center gap-2">
                        <Warehouse className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                        <span>
                          موقع المستودع:{" "}
                          <span className="font-bold text-foreground">{part.warehouseLocation}</span>
                        </span>
                      </div>
                    )}
                    {part.category && (
                      <Badge variant="outline" className="text-xs mt-1">
                        {part.category}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-16 text-center border-2 border-dashed border-border rounded-xl bg-muted/20">
            <Search className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <p className="text-lg font-medium text-muted-foreground">لا توجد قطع مطابقة</p>
            <p className="text-sm text-muted-foreground mt-1">جرب كلمات بحث مختلفة أو ماركة أخرى</p>
          </div>
        )
      }
    </div>
  );
}
