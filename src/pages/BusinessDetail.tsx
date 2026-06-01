import { useRoute } from "wouter";
import { useEffect } from "react";
import { 
  useGetBusiness, 
  useRecordBusinessView,
  getGetBusinessQueryKey 
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Globe, Instagram, Facebook, Clock, CheckCircle2, Share2, Info } from "lucide-react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { FaWhatsapp } from "react-icons/fa";

export default function BusinessDetail() {
  const [, params] = useRoute("/businesses/:id");
  const id = params?.id;

  const { data: businessData, isLoading } = useGetBusiness(id || "", {
    query: {
      enabled: !!id,
      queryKey: getGetBusinessQueryKey(id || "")
    }
  });

  const recordView = useRecordBusinessView();

  useEffect(() => {
    if (id && businessData?.data) {
      // Record view when component mounts and data is loaded
      recordView.mutate({ id });
    }
  }, [id, businessData?.data?.id]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!businessData?.data) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-foreground">لم يتم العثور على العمل</h2>
        <p className="text-muted-foreground mt-2">قد يكون تم حذفه أو أن الرابط غير صحيح</p>
      </div>
    );
  }

  const business = businessData.data;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business.nameAr,
        text: business.descriptionAr || `شاهد ${business.nameAr} على دليل النبك`,
        url: window.location.href,
      });
    }
  };

  const daysAr = {
    saturday: 'السبت',
    sunday: 'الأحد',
    monday: 'الإثنين',
    tuesday: 'الثلاثاء',
    wednesday: 'الأربعاء',
    thursday: 'الخميس',
    friday: 'الجمعة'
  };

  return (
    <div className="pb-20">
      {/* Cover */}
      <div className="h-64 md:h-80 w-full bg-muted relative">
        {business.coverImage ? (
          <img src={business.coverImage} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center">
            {business.category?.icon && <DynamicIcon name={business.category.icon} className="w-32 h-32 text-primary/10" />}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
      </div>

      <div className="container mx-auto px-4 relative -mt-24 sm:-mt-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
              {business.logo ? (
                <img src={business.logo} alt="Logo" className="w-32 h-32 rounded-2xl border-4 border-background shadow-lg object-cover bg-background shrink-0" />
              ) : (
                <div className="w-32 h-32 rounded-2xl border-4 border-background shadow-lg bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold shrink-0">
                  {business.nameAr.charAt(0)}
                </div>
              )}
              <div className="flex-1 pb-2">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground flex items-center gap-2">
                    {business.nameAr}
                    {business.isVerified && <CheckCircle2 className="w-6 h-6 text-blue-500 fill-blue-50" />}
                  </h1>
                </div>
                {business.nameEn && <p className="text-muted-foreground font-medium mb-3" dir="ltr">{business.nameEn}</p>}
                
                <div className="flex flex-wrap items-center gap-3">
                  {business.category && (
                    <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">
                      <DynamicIcon name={business.category.icon} size={14} className="mr-1.5 ml-1" />
                      {business.category.nameAr}
                    </Badge>
                  )}
                  <Badge variant="outline" className="px-3 py-1 text-sm bg-background">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 ml-1 text-primary" />
                    {business.city}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={handleShare} className="h-7 px-2 text-xs rounded-full bg-muted/50 hover:bg-muted">
                    <Share2 className="w-3.5 h-3.5 ml-1.5" />
                    مشاركة
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-6 md:p-8 border border-border shadow-sm">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-primary" />
                عن العمل
              </h2>
              <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none text-muted-foreground leading-loose">
                {business.descriptionAr ? (
                  <p className="whitespace-pre-wrap">{business.descriptionAr}</p>
                ) : (
                  <p className="italic">لا يوجد وصف مضاف حالياً.</p>
                )}
                {business.descriptionEn && (
                  <p className="whitespace-pre-wrap mt-4 pt-4 border-t border-border/50" dir="ltr">{business.descriptionEn}</p>
                )}
              </div>
            </div>

            {business.photos && business.photos.length > 0 && (
              <div className="bg-card rounded-2xl p-6 md:p-8 border border-border shadow-sm">
                <h2 className="text-xl font-bold mb-4">الصور</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {business.photos.map((photo, i) => (
                    <img key={i} src={photo} alt={`${business.nameAr} - ${i}`} className="w-full h-32 sm:h-40 object-cover rounded-xl border border-border/50 hover:opacity-90 transition-opacity cursor-pointer" />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6 pt-2 sm:pt-0">
            {/* Contact Card */}
            <div className="bg-card rounded-2xl p-6 border border-border shadow-sm space-y-5">
              <h3 className="font-bold text-lg mb-2">تواصل معنا</h3>
              
              {business.whatsapp && (
                <a href={`https://wa.me/${business.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 w-full bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 p-3 rounded-xl font-bold transition-colors">
                  <FaWhatsapp className="w-6 h-6" />
                  مراسلة عبر واتساب
                </a>
              )}

              {business.phones.length > 0 && (
                <div className="space-y-3 pt-2">
                  {business.phones.map((phone, i) => (
                    <a key={i} href={`tel:${phone}`} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-foreground font-medium group" dir="ltr">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Phone className="w-5 h-5" />
                      </div>
                      {phone}
                    </a>
                  ))}
                </div>
              )}

              {(business.facebook || business.instagram || business.website) && (
                <div className="pt-4 border-t border-border/50 flex flex-wrap gap-2">
                  {business.facebook && (
                    <a href={business.facebook} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="icon" className="rounded-full text-blue-600 border-blue-200 hover:bg-blue-50">
                        <Facebook className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                  {business.instagram && (
                    <a href={business.instagram} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="icon" className="rounded-full text-pink-600 border-pink-200 hover:bg-pink-50">
                        <Instagram className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                  {business.website && (
                    <a href={business.website} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="icon" className="rounded-full">
                        <Globe className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Address Card */}
            <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                العنوان
              </h3>
              <p className="text-muted-foreground font-medium mb-4">
                {business.city}{business.address ? ` - ${business.address}` : ''}
              </p>
              <div className="w-full h-48 bg-muted rounded-xl border border-border/50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="text-center p-4">
                  <MapPin className="w-8 h-8 mx-auto text-primary mb-2 opacity-50" />
                  <span className="text-sm text-muted-foreground">خريطة الموقع غير متوفرة حالياً</span>
                </div>
              </div>
            </div>

            {/* Working Hours */}
            {business.workingHours && (
              <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  ساعات العمل
                </h3>
                <div className="space-y-2">
                  {Object.entries(business.workingHours).map(([day, hours]) => {
                    // @ts-ignore
                    const dayName = daysAr[day] || day;
                    const isToday = new Date().getDay() === Object.keys(daysAr).indexOf(day);
                    
                    return (
                      <div key={day} className={`flex justify-between items-center p-2 rounded-lg ${isToday ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground'}`}>
                        <span>{dayName}</span>
                        <span>
                          {hours.open ? (
                            hours.from && hours.to ? `${hours.from} - ${hours.to}` : 'مفتوح'
                          ) : (
                            <span className="text-red-500 font-medium bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded">مغلق</span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            <div className="text-center text-xs text-muted-foreground mt-4">
              تمت المشاهدة {business.viewCount} مرة
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}