import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Users, Wrench, Gamepad2 } from "lucide-react";

export default function Home() {
  const cards = [
    {
      title: " قطع غيار السيارات",
      description: "ابحث عن القطع حسب الماركة والرقم OEM والموديل.",
      href: "/cars",
      icon: Wrench,
      color: "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400",
      testid: "card-cars"
    },
    {
      title: "الفروع",
      description: "تصفح مواقع الفروع والمعلومات الأساسية لكل فرع.",
      href: "/branches",
      icon: MapPin,
      color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400",
      testid: "card-branches"
    },
    {
      title: "العملاء",
      description: "اعرض بيانات العملاء والاتصال بهم بسرعة.",
      href: "/customers",
      icon: Users,
      color: "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400",
      testid: "card-customers"
    },   
    {
      title: "ألعاب",
      description: "مارس التعرّف على القطع من خلال التحديات والاختبارات.",
      href: "/training",
      icon: Gamepad2,
      color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400",
      testid: "card-training"
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">أهلاً بكم </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          تطبيق خاص لموظفي المستودعات من اجل تسهيل حفظ القطع
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
        {cards.map((card, index) => (
          <Link key={card.title} href={card.href} className="group outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl" data-testid={card.testid}>
            <Card className="h-full border-border/50 bg-card hover:border-secondary/50 hover:shadow-lg transition-all duration-300 overflow-hidden relative isolate">
              <div className="absolute inset-0 bg-gradient-to-br from-secondary/0 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-8 flex flex-col items-center text-center gap-4">
                <div className={`p-4 rounded-2xl ${card.color} group-hover:scale-110 transition-transform duration-300`}>
                  <card.icon className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-card-foreground mb-2 group-hover:text-primary transition-colors">{card.title}</h2>
                  <p className="text-sm text-muted-foreground">{card.description}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
