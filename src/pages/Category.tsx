import { useRoute, Link } from "wouter";
import { 
  useGetCategoryBySlug, 
  useListBusinesses,
  getGetCategoryBySlugQueryKey,
  getListBusinessesQueryKey
} from "@workspace/api-client-react";
import { BusinessCard } from "@/components/BusinessCard";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicIcon } from "@/components/DynamicIcon";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Category() {
  const [, params] = useRoute("/category/:slug");
  const slug = params?.slug;

  const { data: categoryData, isLoading: isLoadingCategory } = useGetCategoryBySlug(slug || "", {
    query: {
      enabled: !!slug,
      queryKey: getGetCategoryBySlugQueryKey(slug || "")
    }
  });

  const { data: businessesData, isLoading: isLoadingBusinesses } = useListBusinesses(
    { categorySlug: slug },
    { 
      query: { 
        enabled: !!slug,
        queryKey: getListBusinessesQueryKey({ categorySlug: slug }) 
      } 
    }
  );

  const category = categoryData?.data;

  if (isLoadingCategory) {
    return (
      <div>
        <div className="bg-primary/5 py-16">
          <div className="container mx-auto px-4">
            <Skeleton className="h-12 w-1/3 mb-4" />
            <Skeleton className="h-6 w-1/4" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-foreground">لم يتم العثور على التصنيف</h2>
        <div className="mt-8">
          <Link href="/businesses">
            <Button variant="outline">تصفح كل الأعمال</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-primary/5 border-b border-border/50 py-12 md:py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-5 pointer-events-none">
          <DynamicIcon name={category.icon} className="w-96 h-96 text-primary" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <Link href="/businesses" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ArrowRight className="w-4 h-4 ml-1" />
            العودة للدليل
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <DynamicIcon name={category.icon} size={32} />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-foreground mb-2">{category.nameAr}</h1>
              {category.description && (
                <p className="text-lg text-muted-foreground max-w-2xl">{category.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold text-foreground">
            {businessesData?.meta.total || 0} عمل وخدمة مسجلة
          </h2>
        </div>

        {isLoadingBusinesses ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : businessesData?.data.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <DynamicIcon name={category.icon} className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">لا توجد أعمال مسجلة بعد</h3>
            <p className="text-muted-foreground mb-6">كن أول من يضيف عمله في هذا التصنيف.</p>
            <Link href={`/register?category=${category.id}`}>
              <Button>أضف عملك الآن</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businessesData?.data.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}