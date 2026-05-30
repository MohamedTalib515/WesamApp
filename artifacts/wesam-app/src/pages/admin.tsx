import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Settings, Building2, Users, CarFront, Upload, Plus, Loader2,
  Trash2, CheckCircle2, AlertTriangle, FileSpreadsheet, Pencil, Lock, LogOut, Eye, EyeOff, KeyRound
} from "lucide-react";
import {
  useGetBrands, useCreateBrand, useUpdateBrand, useDeleteBrand, getGetBrandsQueryKey,
  useGetBranches, useCreateBranch, useUpdateBranch, useDeleteBranch, getGetBranchesQueryKey,
  useGetCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer, getGetCustomersQueryKey,
  useGetParts, useCreatePart, useUpdatePart, useDeletePart, getGetPartsQueryKey,
} from "@workspace/api-client-react";
import { CityCombobox } from "@/components/city-combobox";
import type { Brand, Branch, Customer, Part } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const brandSchema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  slug: z.string().min(2, "المعرّف مطلوب").regex(/^[a-z0-9-]+$/, "أحرف إنجليزية صغيرة وشرطات فقط"),
  icon: z.string().optional(),
  logoUrl: z.string().optional(),
});

const branchSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(5),
  location: z.string().min(3),
  mapsUrl: z.string().url("رابط غير صالح").optional().or(z.literal("")),
});

const customerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(5),
  location: z.string().min(3),
});

const partSchema = z.object({
  nameAr: z.string().min(2, "اسم القطعة مطلوب"),
  oemCode: z.string().min(2, "رقم OEM مطلوب"),
  brandId: z.number({ required_error: "الماركة مطلوبة" }).int().positive("الماركة مطلوبة"),
  models: z.string().min(1, "الموديل مطلوب"),
  years: z.string().min(1, "السنة مطلوبة"),
  category: z.string().optional(),
  warehouseLocation: z.string().optional(),
  price: z.number().min(0).default(0),
  isSimilar: z.boolean().default(false),
});

const ADMIN_KEY = "wesam_admin_unlocked";
const ADMIN_PW_KEY = "wesam_admin_password";
const DEFAULT_PASSWORD = "wesam2025";

function getStoredPassword() {
  return localStorage.getItem(ADMIN_PW_KEY) || DEFAULT_PASSWORD;
}

export default function Admin() {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(ADMIN_KEY) === "1");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(false);

  // Change password dialog state
  const [changePwOpen, setChangePwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changePwError, setChangePwError] = useState("");
  const [changePwSuccess, setChangePwSuccess] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === getStoredPassword()) {
      localStorage.setItem(ADMIN_KEY, "1");
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
      setPassword("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_KEY);
    setUnlocked(false);
    setPassword("");
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setChangePwError("");
    if (currentPw !== getStoredPassword()) {
      setChangePwError("كلمة السر الحالية غير صحيحة");
      return;
    }
    if (newPw.length < 4) {
      setChangePwError("كلمة السر الجديدة يجب أن تكون 4 أحرف على الأقل");
      return;
    }
    if (newPw !== confirmPw) {
      setChangePwError("كلمة السر الجديدة وتأكيدها غير متطابقتين");
      return;
    }
    localStorage.setItem(ADMIN_PW_KEY, newPw);
    setChangePwSuccess(true);
    setCurrentPw(""); setNewPw(""); setConfirmPw("");
    setTimeout(() => { setChangePwOpen(false); setChangePwSuccess(false); }, 1500);
  };

  if (!unlocked) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Card className="w-full max-w-sm border-border/50 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardContent className="p-8 flex flex-col items-center gap-6">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <Lock className="h-10 w-10 text-primary" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-primary mb-1">لوحة الإدارة</h1>
              <p className="text-sm text-muted-foreground">أدخل كلمة السر للمتابعة</p>
            </div>
            <form onSubmit={handleLogin} className="w-full flex flex-col gap-4">
              <div className="relative">
                <Input
                  type={showPw ? "text" : "password"}
                  placeholder="كلمة السر"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(false); }}
                  className={`text-center text-lg tracking-widest pr-10 ${error ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                  autoFocus
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <p className="text-sm text-red-500 text-center">كلمة السر غير صحيحة</p>
              )}
              <Button type="submit" className="w-full gap-2">
                <Lock className="h-4 w-4" />
                دخول
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-12 animate-in fade-in duration-500">
      {/* Change Password Dialog */}
      <Dialog open={changePwOpen} onOpenChange={(o) => { setChangePwOpen(o); if (!o) { setChangePwError(""); setChangePwSuccess(false); setCurrentPw(""); setNewPw(""); setConfirmPw(""); } }}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-secondary" />
              تغيير كلمة السر
            </DialogTitle>
          </DialogHeader>
          {changePwSuccess ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
              <p className="text-green-600 font-bold">تم تغيير كلمة السر بنجاح</p>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="flex flex-col gap-4 mt-2">
              {/* Current password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">كلمة السر الحالية</label>
                <div className="relative">
                  <Input type={showCurrentPw ? "text" : "password"} value={currentPw} onChange={(e) => { setCurrentPw(e.target.value); setChangePwError(""); }} dir="ltr" className="pr-10" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowCurrentPw(v => !v)} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary" tabIndex={-1}>
                    {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {/* New password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">كلمة السر الجديدة</label>
                <div className="relative">
                  <Input type={showNewPw ? "text" : "password"} value={newPw} onChange={(e) => { setNewPw(e.target.value); setChangePwError(""); }} dir="ltr" className="pr-10" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowNewPw(v => !v)} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary" tabIndex={-1}>
                    {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {/* Confirm password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">تأكيد كلمة السر الجديدة</label>
                <Input type="password" value={confirmPw} onChange={(e) => { setConfirmPw(e.target.value); setChangePwError(""); }} dir="ltr" placeholder="••••••••" />
              </div>
              {changePwError && <p className="text-sm text-red-500">{changePwError}</p>}
              <DialogFooter className="gap-2 mt-2">
                <Button type="button" variant="ghost" onClick={() => setChangePwOpen(false)}>إلغاء</Button>
                <Button type="submit" className="gap-2">
                  <KeyRound className="h-4 w-4" />
                  حفظ
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
            <Settings className="h-8 w-8 text-secondary" />
            لوحة الإدارة
          </h1>
          <p className="text-muted-foreground">إدارة بيانات النظام — الماركات، الفروع، العملاء، استيراد البيانات</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setChangePwOpen(true)} className="gap-2">
            <KeyRound className="h-4 w-4" />
            تغيير كلمة السر
          </Button>
          <Button variant="outline" onClick={handleLogout} className="gap-2 text-muted-foreground">
            <LogOut className="h-4 w-4" />
            خروج
          </Button>
        </div>
      </div>

      <Tabs defaultValue="brands" dir="rtl">
        <TabsList className="grid w-full grid-cols-4 max-w-xl">
          <TabsTrigger value="brands" className="gap-1.5"><CarFront className="h-4 w-4" />الماركات</TabsTrigger>
          <TabsTrigger value="branches" className="gap-1.5"><Building2 className="h-4 w-4" />الفروع</TabsTrigger>
          <TabsTrigger value="customers" className="gap-1.5"><Users className="h-4 w-4" />العملاء</TabsTrigger>
          <TabsTrigger value="parts" className="gap-1.5"><FileSpreadsheet className="h-4 w-4" />قطع الغيار</TabsTrigger>
        </TabsList>
        <TabsContent value="brands" className="mt-6"><BrandsTab /></TabsContent>
        <TabsContent value="branches" className="mt-6"><BranchesTab /></TabsContent>
        <TabsContent value="customers" className="mt-6"><CustomersTab /></TabsContent>
        <TabsContent value="parts" className="mt-6"><PartsTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function BrandsTab() {
  const { data: brands, isLoading } = useGetBrands();
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const addForm = useForm<z.infer<typeof brandSchema>>({
    resolver: zodResolver(brandSchema),
    defaultValues: { name: "", slug: "", icon: "", logoUrl: "" },
  });

  const editForm = useForm<z.infer<typeof brandSchema>>({
    resolver: zodResolver(brandSchema),
    defaultValues: { name: "", slug: "", icon: "", logoUrl: "" },
  });

  const openEdit = (brand: Brand) => {
    setEditingBrand(brand);
    editForm.reset({ name: brand.name, slug: brand.slug, icon: brand.icon ?? "", logoUrl: brand.logoUrl ?? "" });
  };

  const onAdd = (values: z.infer<typeof brandSchema>) => {
    createBrand.mutate(
      { data: { name: values.name, slug: values.slug, ...(values.icon ? { icon: values.icon } : {}), ...(values.logoUrl ? { logoUrl: values.logoUrl } : {}) } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBrandsQueryKey() });
          toast({ title: "تمت إضافة الماركة" });
          addForm.reset();
          setIsAdding(false);
        },
        onError: () => toast({ title: "خطأ في الإضافة", variant: "destructive" }),
      }
    );
  };

  const onEdit = (values: z.infer<typeof brandSchema>) => {
    if (!editingBrand) return;
    updateBrand.mutate(
      { id: editingBrand.id, data: { name: values.name, slug: values.slug, ...(values.icon ? { icon: values.icon } : {}), ...(values.logoUrl !== undefined ? { logoUrl: values.logoUrl || undefined } : {}) } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBrandsQueryKey() });
          toast({ title: "تم تعديل الماركة" });
          setEditingBrand(null);
        },
        onError: () => toast({ title: "خطأ في التعديل", variant: "destructive" }),
      }
    );
  };

  const onDelete = (id: number) => {
    deleteBrand.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBrandsQueryKey() });
          toast({ title: "تم حذف الماركة" });
        },
        onError: () => toast({ title: "خطأ في الحذف", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{brands?.length ?? 0} ماركة مسجلة</p>
        <Button onClick={() => setIsAdding(!isAdding)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />إضافة ماركة
        </Button>
      </div>

      {isAdding && (
        <Card className="border-primary/20 shadow-md animate-in slide-in-from-top-4">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">ماركة جديدة</h3>
            <Form {...addForm}>
              <form onSubmit={addForm.handleSubmit(onAdd)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField control={addForm.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>الاسم (عربي)</FormLabel><FormControl><Input placeholder="هوندا" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={addForm.control} name="slug" render={({ field }) => (
                    <FormItem><FormLabel>المعرّف (إنجليزي)</FormLabel><FormControl><Input placeholder="honda" dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={addForm.control} name="icon" render={({ field }) => (
                    <FormItem><FormLabel>رمز (اختياري)</FormLabel><FormControl><Input placeholder="H" maxLength={2} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={addForm.control} name="logoUrl" render={({ field }) => (
                  <FormItem>
                    <FormLabel>شعار الماركة (صورة)</FormLabel>
                    <div className="flex items-center gap-4">
                      {field.value && (
                        <div className="h-16 w-16 border rounded-lg flex items-center justify-center bg-muted/30 overflow-hidden shrink-0">
                          <img src={field.value} alt="preview" className="h-14 w-14 object-contain" />
                        </div>
                      )}
                      <FormControl>
                        <label className="flex items-center gap-2 cursor-pointer px-4 py-2 border border-dashed border-primary/40 rounded-lg hover:bg-primary/5 transition-colors text-sm text-muted-foreground">
                          <Upload className="h-4 w-4" />
                          {field.value ? "تغيير الصورة" : "رفع صورة / شعار"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const canvas = document.createElement("canvas");
                              const ctx = canvas.getContext("2d")!;
                              const img = new Image();
                              img.onload = () => {
                                const size = 128;
                                canvas.width = size;
                                canvas.height = size;
                                ctx.drawImage(img, 0, 0, size, size);
                                field.onChange(canvas.toDataURL("image/png"));
                              };
                              img.src = URL.createObjectURL(file);
                            }}
                          />
                        </label>
                      </FormControl>
                      {field.value && (
                        <Button variant="ghost" size="sm" type="button" onClick={() => field.onChange("")} className="text-destructive text-xs h-7">
                          حذف
                        </Button>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setIsAdding(false)}>إلغاء</Button>
                  <Button type="submit" disabled={createBrand.isPending}>
                    {createBrand.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}حفظ
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {brands?.map((brand) => (
            <Card key={brand.id} className="border-border/50 hover:shadow-sm transition-shadow group relative">
              <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                {brand.logoUrl ? (
                  <img src={brand.logoUrl} alt={brand.name} className="h-10 w-10 object-contain" />
                ) : (
                  <span className="text-2xl font-black text-primary">{brand.icon ?? brand.slug[0].toUpperCase()}</span>
                )}
                <span className="text-sm font-bold">{brand.name}</span>
                <Badge variant="outline" className="text-xs" dir="ltr">{brand.slug}</Badge>
                <div className="flex gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(brand)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(brand.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingBrand} onOpenChange={(open) => !open && setEditingBrand(null)}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل الماركة — {editingBrand?.name}</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEdit)} className="space-y-4">
              <FormField control={editForm.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>الاسم (عربي)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={editForm.control} name="slug" render={({ field }) => (
                <FormItem><FormLabel>المعرّف (إنجليزي)</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={editForm.control} name="icon" render={({ field }) => (
                <FormItem><FormLabel>الرمز</FormLabel><FormControl><Input maxLength={2} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={editForm.control} name="logoUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>شعار الماركة (صورة)</FormLabel>
                  <div className="flex items-center gap-4">
                    {field.value && (
                      <div className="h-16 w-16 border rounded-lg flex items-center justify-center bg-muted/30 overflow-hidden shrink-0">
                        <img src={field.value} alt="preview" className="h-14 w-14 object-contain" />
                      </div>
                    )}
                    <FormControl>
                      <label className="flex items-center gap-2 cursor-pointer px-4 py-2 border border-dashed border-primary/40 rounded-lg hover:bg-primary/5 transition-colors text-sm text-muted-foreground">
                        <Upload className="h-4 w-4" />
                        {field.value ? "تغيير الصورة" : "رفع صورة / شعار"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const canvas = document.createElement("canvas");
                            const ctx = canvas.getContext("2d")!;
                            const img = new Image();
                            img.onload = () => {
                              const size = 128;
                              canvas.width = size;
                              canvas.height = size;
                              ctx.drawImage(img, 0, 0, size, size);
                              field.onChange(canvas.toDataURL("image/png"));
                            };
                            img.src = URL.createObjectURL(file);
                          }}
                        />
                      </label>
                    </FormControl>
                    {field.value && (
                      <Button variant="ghost" size="sm" type="button" onClick={() => field.onChange("")} className="text-destructive text-xs h-7">
                        حذف
                      </Button>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter>
                <Button variant="ghost" type="button" onClick={() => setEditingBrand(null)}>إلغاء</Button>
                <Button type="submit" disabled={updateBrand.isPending}>
                  {updateBrand.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BranchesTab() {
  const { data: branches, isLoading } = useGetBranches();
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranch = useDeleteBranch();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);

  const addForm = useForm<z.infer<typeof branchSchema>>({
    resolver: zodResolver(branchSchema),
    defaultValues: { name: "", phone: "", location: "", mapsUrl: "" },
  });

  const editForm = useForm<z.infer<typeof branchSchema>>({
    resolver: zodResolver(branchSchema),
    defaultValues: { name: "", phone: "", location: "", mapsUrl: "" },
  });

  const openEdit = (branch: Branch) => {
    setEditingBranch(branch);
    editForm.reset({ name: branch.name, phone: branch.phone, location: branch.location, mapsUrl: branch.mapsUrl ?? "" });
  };

  const onAdd = (values: z.infer<typeof branchSchema>) => {
    createBranch.mutate(
      { data: { name: values.name, phone: values.phone, location: values.location, ...(values.mapsUrl ? { mapsUrl: values.mapsUrl } : {}) } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBranchesQueryKey() });
          toast({ title: "تمت إضافة الفرع" });
          addForm.reset();
          setIsAdding(false);
        },
        onError: () => toast({ title: "خطأ في الإضافة", variant: "destructive" }),
      }
    );
  };

  const onEdit = (values: z.infer<typeof branchSchema>) => {
    if (!editingBranch) return;
    updateBranch.mutate(
      { id: editingBranch.id, data: { name: values.name, phone: values.phone, location: values.location, mapsUrl: values.mapsUrl || undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBranchesQueryKey() });
          toast({ title: "تم تعديل الفرع" });
          setEditingBranch(null);
        },
        onError: () => toast({ title: "خطأ في التعديل", variant: "destructive" }),
      }
    );
  };

  const onDelete = (id: number) => {
    deleteBranch.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBranchesQueryKey() });
          toast({ title: "تم حذف الفرع" });
        },
        onError: () => toast({ title: "خطأ في الحذف", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{branches?.length ?? 0} فروع</p>
        <Button onClick={() => setIsAdding(!isAdding)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />إضافة فرع
        </Button>
      </div>

      {isAdding && (
        <Card className="border-primary/20 shadow-md animate-in slide-in-from-top-4">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">فرع جديد</h3>
            <Form {...addForm}>
              <form onSubmit={addForm.handleSubmit(onAdd)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={addForm.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>الاسم</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={addForm.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>الهاتف</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={addForm.control} name="location" render={({ field }) => (
                    <FormItem>
                      <FormLabel>المدينة</FormLabel>
                      <FormControl>
                        <CityCombobox value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={addForm.control} name="mapsUrl" render={({ field }) => (
                    <FormItem><FormLabel>رابط الخريطة (اختياري)</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setIsAdding(false)}>إلغاء</Button>
                  <Button type="submit" disabled={createBranch.isPending}>حفظ</Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="flex flex-col gap-3">
          {branches?.map((b) => (
            <div key={b.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow">
              <div>
                <p className="font-bold">{b.name}</p>
                <p className="text-sm text-muted-foreground">{b.location} · <span dir="ltr">{b.phone}</span></p>
                {b.mapsUrl && <p className="text-xs text-emerald-600 truncate max-w-xs" dir="ltr">{b.mapsUrl}</p>}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="text-primary hover:text-primary" onClick={() => openEdit(b)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => onDelete(b.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          {branches?.length === 0 && <p className="text-center text-muted-foreground py-8">لا توجد فروع</p>}
        </div>
      )}

      <Dialog open={!!editingBranch} onOpenChange={(open) => !open && setEditingBranch(null)}>
        <DialogContent dir="rtl">
          <DialogHeader><DialogTitle>تعديل الفرع — {editingBranch?.name}</DialogTitle></DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEdit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={editForm.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>الاسم</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={editForm.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>الهاتف</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={editForm.control} name="location" render={({ field }) => (
                  <FormItem>
                    <FormLabel>المدينة</FormLabel>
                    <FormControl>
                      <CityCombobox value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={editForm.control} name="mapsUrl" render={({ field }) => (
                  <FormItem><FormLabel>رابط الخريطة</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <DialogFooter>
                <Button variant="ghost" type="button" onClick={() => setEditingBranch(null)}>إلغاء</Button>
                <Button type="submit" disabled={updateBranch.isPending}>
                  {updateBranch.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CustomersTab() {
  const { data: customers, isLoading } = useGetCustomers();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const addForm = useForm<z.infer<typeof customerSchema>>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: "", phone: "", location: "" },
  });

  const editForm = useForm<z.infer<typeof customerSchema>>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: "", phone: "", location: "" },
  });

  const openEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    editForm.reset({ name: customer.name, phone: customer.phone, location: customer.location });
  };

  const onAdd = (values: z.infer<typeof customerSchema>) => {
    createCustomer.mutate(
      { data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCustomersQueryKey() });
          toast({ title: "تمت إضافة العميل" });
          addForm.reset();
          setIsAdding(false);
        },
        onError: () => toast({ title: "خطأ في الإضافة", variant: "destructive" }),
      }
    );
  };

  const onEdit = (values: z.infer<typeof customerSchema>) => {
    if (!editingCustomer) return;
    updateCustomer.mutate(
      { id: editingCustomer.id, data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCustomersQueryKey() });
          toast({ title: "تم تعديل العميل" });
          setEditingCustomer(null);
        },
        onError: () => toast({ title: "خطأ في التعديل", variant: "destructive" }),
      }
    );
  };

  const onDelete = (id: number) => {
    deleteCustomer.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCustomersQueryKey() });
          toast({ title: "تم حذف العميل" });
        },
        onError: () => toast({ title: "خطأ في الحذف", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{customers?.length ?? 0} عملاء</p>
        <Button onClick={() => setIsAdding(!isAdding)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />إضافة عميل
        </Button>
      </div>

      {isAdding && (
        <Card className="border-primary/20 shadow-md animate-in slide-in-from-top-4">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">عميل جديد</h3>
            <Form {...addForm}>
              <form onSubmit={addForm.handleSubmit(onAdd)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField control={addForm.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>الاسم</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={addForm.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>الهاتف</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={addForm.control} name="location" render={({ field }) => (
                    <FormItem><FormLabel>المدينة</FormLabel>
                      <FormControl>
                        <CityCombobox value={field.value} onChange={field.onChange} />
                      </FormControl>
                    <FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setIsAdding(false)}>إلغاء</Button>
                  <Button type="submit" disabled={createCustomer.isPending}>حفظ</Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="flex flex-col gap-3">
          {customers?.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow">
              <div>
                <p className="font-bold">{c.name}</p>
                <p className="text-sm text-muted-foreground">{c.location} · <span dir="ltr">{c.phone}</span></p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="text-primary hover:text-primary" onClick={() => openEdit(c)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => onDelete(c.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          {customers?.length === 0 && <p className="text-center text-muted-foreground py-8">لا يوجد عملاء</p>}
        </div>
      )}

      <Dialog open={!!editingCustomer} onOpenChange={(open) => !open && setEditingCustomer(null)}>
        <DialogContent dir="rtl">
          <DialogHeader><DialogTitle>تعديل العميل — {editingCustomer?.name}</DialogTitle></DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEdit)} className="space-y-4">
              <FormField control={editForm.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>الاسم</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={editForm.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>الهاتف</FormLabel><FormControl><Input dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={editForm.control} name="location" render={({ field }) => (
                <FormItem><FormLabel>المدينة</FormLabel>
                  <FormControl>
                    <CityCombobox value={field.value} onChange={field.onChange} />
                  </FormControl>
                <FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button variant="ghost" type="button" onClick={() => setEditingCustomer(null)}>إلغاء</Button>
                <Button type="submit" disabled={updateCustomer.isPending}>
                  {updateCustomer.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type ImportStatus = { imported: number; failed: number; errors: string[] } | null;
type PartFormValues = z.infer<typeof partSchema>;

function PartFormFields({ form, brands }: { form: ReturnType<typeof useForm<PartFormValues>>; brands: Brand[] | undefined }) {
  const isSimilar = form.watch("isSimilar");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField control={form.control} name="nameAr" render={({ field }) => (
          <FormItem><FormLabel>اسم القطعة (عربي)</FormLabel><FormControl><Input placeholder="فلتر زيت..." {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="oemCode" render={({ field }) => (
          <FormItem><FormLabel>رقم OEM</FormLabel><FormControl><Input placeholder="C-17201-R40-A00" dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField control={form.control} name="brandId" render={({ field }) => (
          <FormItem><FormLabel>الماركة</FormLabel>
            <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(parseInt(v, 10))}>
              <FormControl><SelectTrigger><SelectValue placeholder="اختر الماركة..." /></SelectTrigger></FormControl>
              <SelectContent>{brands?.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          <FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="price" render={({ field }) => (
          <FormItem><FormLabel>السعر (ريال)</FormLabel><FormControl>
            <Input type="number" min="0" step="0.01" placeholder="0" dir="ltr" className="text-left"
              value={field.value}
              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
            />
          </FormControl><FormMessage /></FormItem>
        )} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField control={form.control} name="models" render={({ field }) => (
          <FormItem><FormLabel>الموديل</FormLabel><FormControl><Input placeholder="اكورد، سيفيك..." {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="years" render={({ field }) => (
          <FormItem><FormLabel>السنة</FormLabel><FormControl><Input placeholder="2008-2012" dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField control={form.control} name="category" render={({ field }) => (
          <FormItem><FormLabel>الفئة (اختياري)</FormLabel><FormControl><Input placeholder="محرك، تبريد..." {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="warehouseLocation" render={({ field }) => (
          <FormItem><FormLabel>موقع المستودع (اختياري)</FormLabel><FormControl><Input placeholder="A-1" dir="ltr" className="text-left" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
      </div>
      {/* مشابه toggle */}
      <FormField control={form.control} name="isSimilar" render={({ field }) => (
        <FormItem>
          <FormLabel>نوع القطعة</FormLabel>
          <FormControl>
            <button
              type="button"
              onClick={() => field.onChange(!field.value)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-bold text-sm transition-all duration-200 select-none ${
                isSimilar
                  ? "bg-red-500 border-red-600 text-white shadow-md scale-105"
                  : "bg-white border-border text-muted-foreground hover:border-red-300 hover:text-red-500"
              }`}
            >
              <AlertTriangle className={`h-4 w-4 ${isSimilar ? "text-white" : "text-muted-foreground"}`} />
              مشابه
            </button>
          </FormControl>
          <p className="text-xs text-muted-foreground mt-1">
            {isSimilar ? "هذه القطعة مشابهة (بديل) — ليست أصلية" : "افتراضي: قطعة أصلية (غير مشابهة)"}
          </p>
          <FormMessage />
        </FormItem>
      )} />
    </div>
  );
}

function PartsTab() {
  const { data: brands } = useGetBrands();
  const { data: parts, isLoading } = useGetParts({});
  const createPart = useCreatePart();
  const updatePart = useUpdatePart();
  const deletePart = useDeletePart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingPart, setEditingPart] = useState<Part | null>(null);
  const [search, setSearch] = useState("");
  const [showImport, setShowImport] = useState(false);

  // Excel import state
  const [importBrandId, setImportBrandId] = useState<string>("");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportStatus>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const addForm = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
    defaultValues: { nameAr: "", oemCode: "", brandId: 0, models: "", years: "", category: "", warehouseLocation: "", price: 0, isSimilar: false },
  });

  const editForm = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
    defaultValues: { nameAr: "", oemCode: "", brandId: 0, models: "", years: "", category: "", warehouseLocation: "", price: 0, isSimilar: false },
  });

  const openEdit = (part: Part) => {
    setEditingPart(part);
    editForm.reset({
      nameAr: part.nameAr,
      oemCode: part.oemCode,
      brandId: part.brandId,
      models: part.models,
      years: part.years,
      category: part.category ?? "",
      warehouseLocation: part.warehouseLocation ?? "",
      price: parseFloat(String(part.price)) || 0,
      isSimilar: part.isSimilar ?? false,
    });
  };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetPartsQueryKey({}) });

  const onAdd = (values: PartFormValues) => {
    createPart.mutate(
      { data: { ...values, category: values.category || undefined, warehouseLocation: values.warehouseLocation || undefined } },
      {
        onSuccess: () => { invalidate(); toast({ title: "تمت إضافة القطعة" }); addForm.reset(); setIsAdding(false); },
        onError: () => toast({ title: "خطأ في الإضافة", variant: "destructive" }),
      }
    );
  };

  const onEdit = (values: PartFormValues) => {
    if (!editingPart) return;
    updatePart.mutate(
      { id: editingPart.id, data: { ...values, category: values.category || undefined, warehouseLocation: values.warehouseLocation || undefined } },
      {
        onSuccess: () => { invalidate(); toast({ title: "تم تعديل القطعة" }); setEditingPart(null); },
        onError: () => toast({ title: "خطأ في التعديل", variant: "destructive" }),
      }
    );
  };

  const onDelete = (id: number) => {
    deletePart.mutate(
      { id },
      {
        onSuccess: () => { invalidate(); toast({ title: "تم حذف القطعة" }); },
        onError: () => toast({ title: "خطأ في الحذف", variant: "destructive" }),
      }
    );
  };

  const handleImport = async () => {
    if (!importFile || !importBrandId) return;
    setImporting(true);
    setImportResult(null);
    try {
      const formData = new FormData();
      formData.append("file", importFile);
      formData.append("brandId", importBrandId);
      const res = await fetch("/api/parts/import", { method: "POST", body: formData });
      const data = await res.json() as ImportStatus;
      setImportResult(data);
      invalidate();
    } catch {
      setImportResult({ imported: 0, failed: 0, errors: ["فشل الاتصال بالخادم"] });
    } finally {
      setImporting(false);
    }
  };

  const filtered = (parts ?? []).filter((p) =>
    !search || p.nameAr.includes(search) || p.oemCode.toLowerCase().includes(search.toLowerCase()) || p.brandName.includes(search)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-2">
        <p className="text-sm text-muted-foreground">{parts?.length ?? 0} قطعة مسجلة</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-amber-400 text-amber-700 hover:bg-amber-50"
            onClick={() => { setShowImport(!showImport); setIsAdding(false); }}
          >
            <FileSpreadsheet className="h-4 w-4" />
            استيراد Excel
          </Button>
          <Button onClick={() => { setIsAdding(!isAdding); setShowImport(false); }} size="sm" className="gap-2">
            <Plus className="h-4 w-4" />إضافة قطعة
          </Button>
        </div>
      </div>

      {/* Excel Import Panel */}
      {showImport && (
        <Card className="border-amber-300 shadow-md animate-in slide-in-from-top-4">
          <CardContent className="p-6">
            <h3 className="font-bold text-base mb-4 flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-amber-600" />
              استيراد من Excel
            </h3>
            <div className="flex flex-col gap-4 max-w-xl">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">ماركة السيارة</label>
                <Select value={importBrandId} onValueChange={setImportBrandId}>
                  <SelectTrigger><SelectValue placeholder="اختر الماركة..." /></SelectTrigger>
                  <SelectContent>{brands?.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">ملف Excel</label>
                <div
                  className="border-2 border-dashed border-amber-300 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-amber-500 transition-colors bg-amber-50/30"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-6 w-6 text-amber-600" />
                  {importFile
                    ? <span className="text-sm font-medium text-primary">{importFile.name}</span>
                    : <span className="text-sm text-muted-foreground">اسحب الملف هنا أو انقر للاختيار</span>
                  }
                </div>
                <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => setImportFile(e.target.files?.[0] ?? null)} />
              </div>
              <Button onClick={handleImport} disabled={!importFile || !importBrandId || importing} className="gap-2 w-fit" data-testid="button-import-parts">
                {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {importing ? "جاري الاستيراد..." : "استيراد القطع"}
              </Button>
              {importResult && (
                <div className={`p-4 rounded-xl border flex flex-col gap-2 ${importResult.failed === 0 ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
                  <div className="flex items-center gap-2 font-bold">
                    {importResult.failed === 0 ? <CheckCircle2 className="h-5 w-5 text-green-600" /> : <AlertTriangle className="h-5 w-5 text-amber-600" />}
                    <span>تم استيراد {importResult.imported} قطعة</span>
                    {importResult.failed > 0 && <span className="text-amber-600">· {importResult.failed} فشل</span>}
                  </div>
                  {importResult.errors && importResult.errors.length > 0 && (
                    <ul className="text-xs text-muted-foreground list-disc list-inside">
                      {importResult.errors.map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  )}
                </div>
              )}
              <Card className="border-border/40 bg-muted/30">
                <CardContent className="p-4">
                  <p className="text-xs font-semibold mb-2">تنسيق الملف المطلوب:</p>
                  <div className="overflow-x-auto">
                    <table className="text-xs w-full border-collapse">
                      <thead>
                        <tr className="bg-muted">
                          {["nameAr", "oemCode", "models", "years", "category", "warehouseLocation", "price", "isSimilar"].map((h) => (
                            <th key={h} className="border px-2 py-1 text-right font-mono">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border px-2 py-1">قربة هواء</td>
                          <td className="border px-2 py-1 font-mono" dir="ltr">C-17201-R40-A00</td>
                          <td className="border px-2 py-1">اكورد</td>
                          <td className="border px-2 py-1">2008-2012</td>
                          <td className="border px-2 py-1">محرك</td>
                          <td className="border px-2 py-1">A-1</td>
                          <td className="border px-2 py-1">150</td>
                          <td className="border px-2 py-1">false</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">عمود <span className="font-mono">isSimilar</span>: اكتب <span className="font-mono">true</span> أو <span className="font-mono">نعم</span> للقطع المشابهة</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Form */}
      {isAdding && (
        <Card className="border-primary/20 shadow-md animate-in slide-in-from-top-4">
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">قطعة غيار جديدة</h3>
            <Form {...addForm}>
              <form onSubmit={addForm.handleSubmit(onAdd)} className="space-y-4">
                <PartFormFields form={addForm} brands={brands} />
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => { setIsAdding(false); addForm.reset(); }}>إلغاء</Button>
                  <Button type="submit" disabled={createPart.isPending}>
                    {createPart.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}حفظ
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <Input
        placeholder="بحث بالاسم أو رقم OEM أو الماركة..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      {/* Parts List */}
      {isLoading ? (
        <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted text-right">
                <th className="px-4 py-3 font-semibold">الاسم</th>
                <th className="px-4 py-3 font-semibold">رقم OEM</th>
                <th className="px-4 py-3 font-semibold">الماركة</th>
                <th className="px-4 py-3 font-semibold">السعر</th>
                <th className="px-4 py-3 font-semibold">الموديل</th>
                <th className="px-4 py-3 font-semibold">السنة</th>
                <th className="px-4 py-3 font-semibold">الفئة</th>
                <th className="px-4 py-3 font-semibold">المستودع</th>
                <th className="px-4 py-3 font-semibold">النوع</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((part, idx) => (
                <tr key={part.id} className={`border-t border-border/40 hover:bg-muted/30 transition-colors ${idx % 2 === 0 ? "" : "bg-muted/10"}`}>
                  <td className="px-4 py-3 font-medium">{part.nameAr}</td>
                  <td className="px-4 py-3 font-mono text-xs text-secondary" dir="ltr">{part.oemCode}</td>
                  <td className="px-4 py-3">{part.brandName}</td>
                  <td className="px-4 py-3 font-bold text-primary">{parseFloat(String(part.price)).toFixed(2)} ر.س</td>
                  <td className="px-4 py-3">{part.models}</td>
                  <td className="px-4 py-3">{part.years}</td>
                  <td className="px-4 py-3">{part.category ?? "—"}</td>
                  <td className="px-4 py-3">{part.warehouseLocation ?? "—"}</td>
                  <td className="px-4 py-3">
                    {part.isSimilar ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500 text-white text-xs font-bold">
                        <AlertTriangle className="h-3 w-3" />مشابه
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-green-100 text-green-700 text-xs font-medium">أصلي</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(part)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(part.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-muted-foreground">لا توجد قطع</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingPart} onOpenChange={(open) => !open && setEditingPart(null)}>
        <DialogContent dir="rtl" className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل القطعة — {editingPart?.nameAr}</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEdit)} className="space-y-4">
              <PartFormFields form={editForm} brands={brands} />
              <DialogFooter>
                <Button variant="ghost" type="button" onClick={() => setEditingPart(null)}>إلغاء</Button>
                <Button type="submit" disabled={updatePart.isPending}>
                  {updatePart.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
