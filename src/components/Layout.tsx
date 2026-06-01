import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Store, Search, Menu, X, PlusCircle, MapPin, Phone, Info } from "lucide-react";
import { useState } from "react";
import { Input } from "./ui/input";

export function Layout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/businesses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { href: "/", label: "الرئيسية", icon: Store },
    { href: "/businesses", label: "الدليل", icon: Search },
    { href: "/about", label: "عن الدليل", icon: Info },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-primary text-primary-foreground rounded-lg flex items-center justify-center group-hover:bg-primary/90 transition-colors shadow-sm">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <span className="font-bold text-xl block leading-none text-foreground tracking-tight">دليل النبك</span>
                <span className="text-[10px] text-muted-foreground font-medium">كل ما تحتاجه في مدينتك</span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 pr-6 border-r border-border/50 mr-2">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button variant={location === link.href ? "secondary" : "ghost"} className={`font-semibold ${location === link.href ? '' : 'text-muted-foreground'}`}>
                    <link.icon className="w-4 h-4 ml-1.5" />
                    {link.label}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <form onSubmit={handleSearch} className="relative w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="ابحث عن طبيب، مطعم، صيدلية..."
                className="pl-3 pr-9 rounded-full bg-muted/50 border-transparent focus-visible:bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            <Link href="/register">
              <Button className="rounded-full shadow-sm font-bold">
                <PlusCircle className="w-4 h-4 ml-2" />
                أضف عملك
              </Button>
            </Link>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background p-4 flex flex-col gap-4 shadow-lg animate-in slide-in-from-top-2">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="ابحث عن طبيب، مطعم..."
                className="pl-3 pr-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant={location === link.href ? "secondary" : "ghost"} className="w-full justify-start">
                    <link.icon className="w-5 h-5 ml-3" />
                    {link.label}
                  </Button>
                </Link>
              ))}
              <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full mt-2 justify-start font-bold">
                  <PlusCircle className="w-5 h-5 ml-3" />
                  أضف عملك مجاناً
                </Button>
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-card border-t border-border mt-12 py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2 group inline-flex">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                <Store className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl text-foreground">دليل النبك</span>
            </Link>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              بوابتك الشاملة لكل الخدمات والأعمال في مدينة النبك. نهدف إلى ربط المجتمع المحلي وتسهيل الوصول إلى الخدمات.
            </p>
            <div className="flex gap-4">
              {/* Social icons could go here */}
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-bold text-foreground">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link></li>
              <li><Link href="/businesses" className="hover:text-primary transition-colors">تصفح الدليل</Link></li>
              <li><Link href="/register" className="hover:text-primary transition-colors">أضف عملك</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">من نحن</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-foreground">تواصل معنا</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                سوريا - ريف دمشق - النبك
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <a href="tel:+963900000000" dir="ltr" className="hover:text-primary transition-colors">+963 90 000 0000</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} دليل النبك. جميع الحقوق محفوظة.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground transition-colors">سياسة الخصوصية</a>
            <a href="#" className="hover:text-foreground transition-colors">شروط الاستخدام</a>
          </div>
        </div>
      </footer>
    </div>
  );
}