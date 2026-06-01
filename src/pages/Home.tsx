import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Building2, Users, LayoutGrid, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { 
  useGetDirectoryStats, 
  useListCategories, 
  useGetRecentBusinesses,
  getGetDirectoryStatsQueryKey,
  getListCategoriesQueryKey,
  getGetRecentBusinessesQueryKey
} from "@workspace/api-client-react";
import { BusinessCard } from "@/components/BusinessCard";
import { DynamicIcon } from "@/components/DynamicIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: statsData, isLoading: isLoadingStats } = useGetDirectoryStats({
    query: { queryKey: getGetDirectoryStatsQueryKey() }
  });
  
  const { data: categoriesData, isLoading: isLoadingCategories } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() }
  });

  const { data: recentBusinessesData, isLoading: isLoadingRecent } = useGetRecentBusinesses(
    { limit: 6 },
    { query: { queryKey: getGetRecentBusinessesQueryKey({ limit: 6 }) } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/businesses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-primary/5 py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] mix-blend-multiply pointer-events-none"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="px-4 py-1.5 rounded-full text-sm font-semibold mb-4 mx-auto inline-flex shadow-sm">
              <MapPin className="w-4 h-4 ml-2 text-primary" />
              مدينتك بين يديك
            </Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold text-foreground tracking-tight leading-tight">
              ابحث عن أي شيء في <span className="text-primary block mt-2">مدينة النبك</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              أطباء، صيدليات، مطاعم، مهنيين، وكل ما تحتاجه من خدمات وأعمال في مدينتك، مجمعة في مكان واحد.
            </p>
            
            <div className="bg-card p-2 rounded-2xl shadow-xl max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 border border-border/50">
              <form onSubmit={handleSearch} className="flex-1 flex relative">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  type="search"
                  placeholder="ابحث هنا..."
                  className="pl-4 pr-12 h-14 rounded-xl border-none bg-muted/30 focus-visible:ring-0 text-lg shadow-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
              <Button onClick={handleSearch} className="h-14 rounded-xl px-8 text-lg font-bold shadow-md">
                بحث
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-4 text-sm font-medium">
              <span className="text-muted-foreground">شائع:</span>
              {['صيدلية', 'طبيب أطفال', 'مطعم', 'سوبر ماركت'].map(term => (
                <Link key={term} href={`/businesses?search=${term}`} className="text-primary hover:underline bg-primary/5 px-3 py-1 rounded-full">
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center max-w-4xl mx-auto">
            <div className="space-y-2 p-4 rounded-2xl bg-muted/30">
              <Building2 className="w-8 h-8 mx-auto text-secondary mb-3" />
              <div className="text-3xl font-black text-foreground">
                {isLoadingStats ? <Skeleton className="h-9 w-16 mx-auto" /> : statsData?.totalBusinesses || 0}
              </div>
              <div className="text-sm font-medium text-muted-foreground">عمل وخدمة</div>
            </div>
            <div className="space-y-2 p-4 rounded-2xl bg-muted/30">
              <LayoutGrid className="w-8 h-8 mx-auto text-primary mb-3" />
              <div className="text-3xl font-black text-foreground">
                {isLoadingStats ? <Skeleton className="h-9 w-16 mx-auto" /> : statsData?.totalCategories || 0}
              </div>
              <div className="text-sm font-medium text-muted-foreground">تصنيف</div>
            </div>
            <div className="space-y-2 p-4 rounded-2xl bg-muted/30">
              <MapPin className="w-8 h-8 mx-auto text-destructive mb-3" />
              <div className="text-3xl font-black text-foreground">
                {isLoadingStats ? <Skeleton className="h-9 w-16 mx-auto" /> : statsData?.totalCities || 1}
              </div>
              <div className="text-sm font-medium text-muted-foreground">مدينة وموقع</div>
            </div>
            <div className="space-y-2 p-4 rounded-2xl bg-muted/30">
              <Users className="w-8 h-8 mx-auto text-blue-500 mb-3" />
              <div className="text-3xl font-black text-foreground">
                {isLoadingStats ? <Skeleton className="h-9 w-16 mx-auto" /> : (statsData?.totalBusinesses ? Math.floor(statsData.totalBusinesses * 15) : 0)}+
              </div>
              <div className="text-sm font-medium text-muted-foreground">زيارة شهرية</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">تصفح الأقسام</h2>
              <p className="text-muted-foreground font-medium">اكتشف الأعمال والخدمات حسب التصنيف</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {isLoadingCategories ? (
              Array(12).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))
            ) : (
              categoriesData?.data.map((category) => (
                <Link key={category.id} href={`/category/${category.slug}`}>
                  <div className="group bg-card border border-border rounded-2xl p-6 text-center hover-elevate transition-all duration-300 h-full flex flex-col items-center justify-center gap-3 hover:border-primary/50 cursor-pointer">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                      <DynamicIcon name={category.icon} size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{category.nameAr}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{category.businessCount} عمل</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recent Businesses */}
      <section className="py-20 bg-muted/30 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">أحدث الإضافات</h2>
              <p className="text-muted-foreground font-medium">تعرف على الأعمال والخدمات المضافة حديثاً للدليل</p>
            </div>
            <Link href="/businesses">
              <Button variant="outline" className="hidden sm:flex font-bold">
                عرض الكل
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingRecent ? (
              Array(6).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-2xl" />
              ))
            ) : (
              recentBusinessesData?.data.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))
            )}
          </div>
          
          <div className="mt-8 text-center sm:hidden">
            <Link href="/businesses">
              <Button variant="outline" className="w-full font-bold">
                عرض كل الأعمال
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-multiply"></div>
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">صاحب عمل أو خدمة في النبك؟</h2>
          <p className="text-xl text-primary-foreground/90 mb-8 leading-relaxed">
            انضم إلى أكبر دليل محلي في المدينة. أضف عملك مجاناً واجعل وصول الزبائن إليك أسهل.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="rounded-full px-8 text-lg font-bold shadow-lg hover:scale-105 transition-transform">
              أضف عملك الآن
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}