import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useListCategories,
  useCreateBusiness,
  getListCategoriesQueryKey 
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Store, CheckCircle2, Phone, MapPin, Building, Share2 } from "lucide-react";
import { toast } from "sonner";

const phoneRegex = /^(\+963|0)?9\d{8}$|^0\d{8}$/;

const formSchema = z.object({
  nameAr: z.string().min(3, "الاسم يجب أن يكون 3 أحرف على الأقل"),
  nameEn: z.string().optional(),
  categoryId: z.coerce.number().min(1, "الرجاء اختيار التصنيف"),
  city: z.string().min(2, "الرجاء إدخال المدينة"),
  address: z.string().optional(),
  descriptionAr: z.string().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل").optional().or(z.literal("")),
  phones: z.string().min(1, "الرجاء إدخال رقم هاتف واحد على الأقل"), // Will split by comma later
  whatsapp: z.string().optional(),
  ownerName: z.string().min(3, "الرجاء إدخال اسم صاحب العمل"),
  ownerPhone: z.string().regex(phoneRegex, "الرجاء إدخال رقم هاتف صحيح"),
  facebook: z.string().url("الرجاء إدخال رابط صحيح").optional().or(z.literal("")),
  instagram: z.string().url("الرجاء إدخال رابط صحيح").optional().or(z.literal(""))
});

type FormValues = z.infer<typeof formSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get("category");
  
  const [isSuccess, setIsSuccess] = useState(false);

  const { data: categoriesData } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() }
  });

  const createBusiness = useCreateBusiness();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nameAr: "",
      nameEn: "",
      categoryId: initialCategory ? Number(initialCategory) : 0,
      city: "النبك", // Default
      address: "",
      descriptionAr: "",
      phones: "",
      whatsapp: "",
      ownerName: "",
      ownerPhone: "",
      facebook: "",
      instagram: ""
    }
  });

  const onSubmit = (values: FormValues) => {
    // Process phones string into array
    const phonesList = values.phones.split(/[,،-]/).map(p => p.trim()).filter(Boolean);
    
    // Clean up optional urls
    const cleanValues = {
      ...values,
      facebook: values.facebook || undefined,
      instagram: values.instagram || undefined,
      descriptionAr: values.descriptionAr || undefined,
      nameEn: values.nameEn || undefined,
      address: values.address || undefined,
      whatsapp: values.whatsapp || undefined,
    };
    
    const payload = {
      ...cleanValues,
      phones: phonesList
    };

    createBusiness.mutate({ data: payload }, {
      onSuccess: () => {
        setIsSuccess(true);
        window.scrollTo(0, 0);
      },
      onError: (error) => {
        console.error("Failed to register:", error);
        toast.error("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.");
      }
    });
  };

  if (isSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-card max-w-lg w-full rounded-3xl p-8 md:p-12 text-center border border-border shadow-xl">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-foreground mb-4">تم استلام طلبك بنجاح!</h1>
          <p className="text-lg text-muted-foreground mb-8">
            شكراً لإضافة عملك في دليل النبك. سيقوم فريقنا بمراجعة المعلومات ونشرها في أقرب وقت ممكن.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => setLocation("/")} size="lg" className="font-bold">
              العودة للرئيسية
            </Button>
            <Button onClick={() => setIsSuccess(false)} variant="outline" size="lg">
              إضافة عمل آخر
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-muted/30 py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-foreground mb-3">أضف عملك للدليل</h1>
          <p className="text-lg text-muted-foreground">انضم إلى مجتمع الأعمال في النبك واجعل وصول الزبائن إليك أسهل</p>
        </div>

        <div className="bg-card rounded-3xl p-6 md:p-10 border border-border shadow-lg">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Section 1 */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-border/50 pb-2">
                  <Building className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">معلومات العمل الأساسية</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="nameAr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم العمل (بالعربية) <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="مثال: صيدلية الشفاء" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="nameEn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اسم العمل (بالإنكليزية) <span className="text-muted-foreground font-normal text-xs ml-1">(اختياري)</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Example: Al Shifa Pharmacy" dir="ltr" className="text-left" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>التصنيف <span className="text-destructive">*</span></FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(Number(val))} 
                        value={field.value ? String(field.value) : undefined}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر تصنيف عملك" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categoriesData?.data.map(cat => (
                            <SelectItem key={cat.id} value={String(cat.id)}>{cat.nameAr}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="descriptionAr"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>وصف العمل أو الخدمات المقدمة</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="اكتب نبذة مختصرة عن الخدمات التي تقدمها..." 
                          className="resize-none h-24"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Section 2 */}
              <div className="space-y-6 pt-4">
                <div className="flex items-center gap-2 border-b border-border/50 pb-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">العنوان ومعلومات التواصل</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المدينة <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>العنوان التفصيلي</FormLabel>
                        <FormControl>
                          <Input placeholder="مثال: الشارع العام، مقابل البلدية" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="phones"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>أرقام الهواتف <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="افصل بين الأرقام بفاصلة" dir="ltr" className="text-left" {...field} />
                        </FormControl>
                        <FormDescription className="text-right">مثال: 0111234567, 0999000000</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رقم الواتساب <span className="text-muted-foreground font-normal text-xs ml-1">(اختياري)</span></FormLabel>
                        <FormControl>
                          <Input placeholder="9639xxxxxx" dir="ltr" className="text-left" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 3 */}
              <div className="space-y-6 pt-4">
                <div className="flex items-center gap-2 border-b border-border/50 pb-2">
                  <Share2 className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">التواصل الاجتماعي (اختياري)</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="facebook"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رابط صفحة فيسبوك</FormLabel>
                        <FormControl>
                          <Input placeholder="https://facebook.com/..." dir="ltr" className="text-left" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="instagram"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رابط حساب انستغرام</FormLabel>
                        <FormControl>
                          <Input placeholder="https://instagram.com/..." dir="ltr" className="text-left" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Section 4 */}
              <div className="space-y-6 pt-4 bg-muted/30 p-6 rounded-2xl border border-border/50">
                <div className="flex items-center gap-2 border-b border-border/50 pb-2">
                  <Phone className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">معلومات صاحب الطلب</h2>
                  <span className="text-xs text-muted-foreground ml-auto">هذه المعلومات سرية ولن تظهر للعلن</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="ownerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الاسم الكامل <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="ownerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رقم الهاتف <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input dir="ltr" className="text-left" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full h-14 text-lg font-bold rounded-xl"
                disabled={createBusiness.isPending}
              >
                {createBusiness.isPending ? "جاري الإرسال..." : "إرسال الطلب للمراجعة"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}