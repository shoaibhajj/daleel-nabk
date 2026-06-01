import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { DynamicIcon } from "./DynamicIcon";
import { MapPin, Phone, CheckCircle2, Clock } from "lucide-react";
import type { Business } from "@workspace/api-client-react/src/generated/api.schemas";

export function BusinessCard({ business }: { business: Business }) {
  const currentDay = new Date().getDay();
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
  const todayHours = business.workingHours?.[days[currentDay]];
  
  const isOpenNow = todayHours?.open;

  return (
    <Card className="flex flex-col h-full hover-elevate transition-all duration-300 border-border overflow-hidden group">
      {business.coverImage && (
        <div className="h-32 w-full overflow-hidden bg-muted">
          <img 
            src={business.coverImage} 
            alt={business.nameAr} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
      <CardHeader className="pb-2 pt-4 flex-none">
        <div className="flex justify-between items-start gap-2">
          <div className="flex gap-3 items-center">
            {business.logo ? (
              <img src={business.logo} alt={business.nameAr} className="w-12 h-12 rounded-md object-cover border border-border" />
            ) : (
              <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
                {business.category?.icon ? <DynamicIcon name={business.category.icon} size={24} /> : <span className="font-bold text-xl">{business.nameAr.charAt(0)}</span>}
              </div>
            )}
            <div>
              <h3 className="font-bold text-lg text-foreground flex items-center gap-1.5 leading-tight">
                <Link href={`/businesses/${business.id}`} className="hover:text-primary transition-colors">
                  {business.nameAr}
                </Link>
                {business.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-blue-500 fill-blue-50 shrink-0" />
                )}
              </h3>
              {business.category && (
                <Link href={`/category/${business.category.slug}`}>
                  <Badge variant="secondary" className="mt-1 font-medium text-xs rounded-sm hover:bg-secondary/80">
                    <DynamicIcon name={business.category.icon} size={12} className="mr-1 ml-0.5" />
                    {business.category.nameAr}
                  </Badge>
                </Link>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-4 flex-grow flex flex-col gap-2.5">
        {business.descriptionAr && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {business.descriptionAr}
          </p>
        )}
        <div className="space-y-1.5 mt-auto pt-2">
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 shrink-0 text-primary mt-0.5" />
            <span className="line-clamp-1">{business.city}{business.address ? ` - ${business.address}` : ''}</span>
          </div>
          {business.phones.length > 0 && (
            <div className="flex items-start gap-2 text-sm">
              <Phone className="w-4 h-4 shrink-0 text-primary mt-0.5" />
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {business.phones.slice(0, 2).map((phone, i) => (
                  <a key={i} href={`tel:${phone}`} className="hover:text-primary transition-colors inline-block" dir="ltr">
                    {phone}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-0 flex-none border-t border-border/50 pt-3 mt-auto bg-muted/20">
        <div className="flex items-center justify-between w-full text-xs">
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
            {isOpenNow ? (
              <span className="text-green-600 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded">مفتوح الآن</span>
            ) : (
              <span className="text-red-600 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded">مغلق</span>
            )}
            {isOpenNow && todayHours?.to && <span className="text-muted-foreground mr-1">حتى {todayHours.to}</span>}
          </div>
          <Link href={`/businesses/${business.id}`} className="text-primary hover:underline font-semibold">
            التفاصيل
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}