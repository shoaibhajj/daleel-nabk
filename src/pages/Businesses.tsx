import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  useListBusinesses,
  getListBusinessesQueryKey,
  useListCategories,
  getListCategoriesQueryKey
} from "@workspace/api-client-react";
import { BusinessCard } from "@/components/BusinessCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function Businesses() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";
  
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const debouncedSearch = useDebounce(searchTerm, 500);
  
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [hasPhoneOnly, setHasPhoneOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "alphabetical" | "views">("newest");
  
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Update URL when search changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (selectedCategory) params.set("category", selectedCategory);
    
    const newSearch = params.toString();
    const newUrl = newSearch ? `/businesses?${newSearch}` : "/businesses";
    
    // Only update if URL actually changed to prevent loops
    if (window.location.search !== `?${newSearch}` && (window.location.search || newSearch)) {
      setLocation(newUrl, { replace: true });
    }
  }, [debouncedSearch, selectedCategory, setLocation]);

  const { data: categoriesData } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() }
  });

  const effectiveCategory = (selectedCategory && selectedCategory !== "all") ? selectedCategory : undefined;

  const { data: businessesData, isLoading } = useListBusinesses(
    { 
      search: debouncedSearch || undefined,
      categorySlug: effectiveCategory,
      verified: verifiedOnly || undefined,
      hasPhone: hasPhoneOnly || undefined,
      sort: sortBy
    },
    { 
      query: { 
        queryKey: getListBusinessesQueryKey({ 
          search: debouncedSearch || undefined,
          categorySlug: effectiveCategory,
          verified: verifiedOnly || undefined,
          hasPhone: hasPhoneOnly || undefined,
          sort: sortBy
        }) 
      } 
    }
  );

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setVerifiedOnly(false);
    setHasPhoneOnly(false);
    setSortBy("newest");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Mobile Filters Toggle */}
        <div className="md:hidden flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="ابحث..." 
              className="pl-3 pr-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" onClick={() => setIsFiltersOpen(!isFiltersOpen)}>
            <SlidersHorizontal className="w-4 h-4" />
          </Button>
        </div>

        {/* Sidebar Filters */}
        <aside className={`w-full md:w-64 shrink-0 space-y-6 ${isFiltersOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-card border border-border rounded-xl p-5 space-y-6 sticky top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Filter className="w-5 h-5 text-primary" />
                تصفية النتائج
              </h2>
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs">
                مسح الكل
              </Button>
            </div>

            <div className="hidden md:block space-y-2">
              <Label>بحث</Label>
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="ابحث عن اسم، تخصص..." 
                  className="pl-3 pr-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>التصنيف</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="كل التصنيفات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل التصنيفات</SelectItem>
                  {categoriesData?.data.map(cat => (
                    <SelectItem key={cat.id} value={cat.slug}>{cat.nameAr}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>الترتيب حسب</Label>
              <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="الأحدث" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">الأحدث</SelectItem>
                  <SelectItem value="views">الأكثر مشاهدة</SelectItem>
                  <SelectItem value="alphabetical">أ-ي</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 pt-2 border-t border-border/50">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox 
                  id="verified" 
                  checked={verifiedOnly} 
                  onCheckedChange={(c) => setVerifiedOnly(c as boolean)} 
                />
                <Label htmlFor="verified" className="cursor-pointer">حسابات موثقة فقط</Label>
              </div>
              <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox 
                  id="hasPhone" 
                  checked={hasPhoneOnly} 
                  onCheckedChange={(c) => setHasPhoneOnly(c as boolean)} 
                />
                <Label htmlFor="hasPhone" className="cursor-pointer">لديهم رقم هاتف</Label>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-foreground">
              {selectedCategory && categoriesData 
                ? categoriesData.data.find(c => c.slug === selectedCategory)?.nameAr || 'الدليل'
                : 'دليل الأعمال والخدمات'}
            </h1>
            <p className="text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full inline-block w-fit">
              {isLoading ? 'جاري البحث...' : `${businessesData?.meta.total || 0} نتيجة`}
            </p>
          </div>

          {(debouncedSearch || selectedCategory || verifiedOnly || hasPhoneOnly) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {debouncedSearch && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  بحث: {debouncedSearch}
                  <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setSearchTerm("")} />
                </Badge>
              )}
              {selectedCategory && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  قسم: {categoriesData?.data.find(c => c.slug === selectedCategory)?.nameAr}
                  <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setSelectedCategory("")} />
                </Badge>
              )}
              {verifiedOnly && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  موثق فقط
                  <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setVerifiedOnly(false)} />
                </Badge>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-2xl" />
              ))}
            </div>
          ) : businessesData?.data.length === 0 ? (
            <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground mb-6">لم نتمكن من العثور على ما تبحث عنه. جرب تغيير كلمات البحث أو الفلاتر.</p>
              <Button onClick={clearFilters} variant="outline">مسح كل الفلاتر</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {businessesData?.data.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}