import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MapPin, Building2, Plus, Loader2, Map } from "lucide-react";
import { useGetBranches, useCreateBranch, getGetBranchesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { CityCombobox } from "@/components/city-combobox";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function formatWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return "965" + digits.slice(1);
  return digits;
}

const branchSchema = z.object({
  name: z.string().min(2, "الاسم مطلوب (على الأقل حرفين)"),
  phone: z.string().min(5, "رقم الهاتف مطلوب"),
  location: z.string().min(3, "الموقع مطلوب"),
  mapsUrl: z.string().url("رابط الخريطة غير صالح").optional().or(z.literal("")),
});

export default function Branches() {
  const { data: branches, isLoading } = useGetBranches();
  const createBranch = useCreateBranch();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [cityFilter, setCityFilter] = useState("");

  const form = useForm<z.infer<typeof branchSchema>>({
    resolver: zodResolver(branchSchema),
    defaultValues: { name: "", phone: "", location: "", mapsUrl: "" },
  });

  const cities = branches
    ? Array.from(new Set(branches.map((b) => b.location).filter(Boolean))).sort()
    : [];

  const filtered = cityFilter
    ? (branches ?? []).filter((b) => b.location === cityFilter)
    : (branches ?? []);

  const onSubmit = (values: z.infer<typeof branchSchema>) => {
    const data = {
      name: values.name,
      phone: values.phone,
      location: values.location,
      ...(values.mapsUrl ? { mapsUrl: values.mapsUrl } : {}),
    };
    createBranch.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBranchesQueryKey() });
        toast({ title: "تم الإضافة بنجاح" });
        form.reset();
        setIsAdding(false);
      },
      onError: () => toast({ title: "خطأ", variant: "destructive" }),
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
            <Building2 className="h-8 w-8 text-secondary" />
            فروع وسام
          </h1>
          <p className="text-muted-foreground">إدارة والتواصل مع فروع الشركة</p>
        </div>
      </div>

      {/* City filter */}
      {cities.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCityFilter("")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              cityFilter === ""
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted text-muted-foreground border-border hover:border-primary/40"
            }`}
          >
            الكل
          </button>
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setCityFilter(city === cityFilter ? "" : city)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                cityFilter === city
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted text-muted-foreground border-border hover:border-primary/40"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((branch) => (
            <Card key={branch.id} className="overflow-hidden border-border/50 hover:shadow-md transition-shadow group" data-testid={`card-branch-${branch.id}`}>
              <div className="h-2 bg-secondary" />
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-card-foreground mb-4 group-hover:text-primary transition-colors">
                  {branch.name}
                </h3>
                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-3 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-secondary" />
                    <span>{branch.location}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium text-foreground">
                    <Phone className="h-4 w-4 shrink-0 text-secondary" />
                    <span dir="ltr">{branch.phone}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5 border-primary/20 hover:bg-primary/5 hover:text-primary" asChild data-testid={`button-call-branch-${branch.id}`}>
                    <a href={`tel:${branch.phone}`}>
                      <Phone className="h-3.5 w-3.5" />
                      اتصال
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-400" asChild data-testid={`button-whatsapp-branch-${branch.id}`}>
                    <a href={`https://wa.me/${formatWhatsApp(branch.phone)}`} target="_blank" rel="noreferrer">
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      واتساب
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400" asChild data-testid={`button-maps-branch-${branch.id}`}>
                    <a href={branch.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.location)}`} target="_blank" rel="noreferrer">
                      <Map className="h-3.5 w-3.5" />
                      خريطة
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-border rounded-xl bg-muted/20">
              <Building2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium text-muted-foreground">لا توجد فروع</p>
            </div>
          )}
        </div>
      )}

      {isAdding && (
        <Card className="border-primary/20 shadow-lg animate-in slide-in-from-bottom-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-primary mb-1">إضافة فرع جديد</h2>
            <p className="text-sm text-muted-foreground mb-6">أدخل تفاصيل الفرع الجديد</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>اسم الفرع</FormLabel><FormControl><Input placeholder="فرع الشويخ..." {...field} data-testid="input-branch-name" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>رقم الهاتف</FormLabel><FormControl><Input placeholder="965..." dir="ltr" className="text-left" {...field} data-testid="input-branch-phone" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem>
                      <FormLabel>المدينة</FormLabel>
                      <FormControl>
                        <CityCombobox value={field.value} onChange={field.onChange} data-testid="input-branch-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="mapsUrl" render={({ field }) => (
                    <FormItem><FormLabel>رابط Google Maps (اختياري)</FormLabel><FormControl><Input placeholder="https://maps.google.com/..." dir="ltr" className="text-left" {...field} data-testid="input-branch-maps" /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setIsAdding(false)} data-testid="button-cancel-branch">إلغاء</Button>
                  <Button type="submit" disabled={createBranch.isPending} data-testid="button-submit-branch">
                    {createBranch.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    حفظ الفرع
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
