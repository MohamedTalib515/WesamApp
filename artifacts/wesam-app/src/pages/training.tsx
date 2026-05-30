import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  GraduationCap, RotateCcw, ChevronRight, ChevronLeft,
  Clock, Trophy, Loader2, BookOpen, Gamepad2, CheckCircle2, XCircle
} from "lucide-react";
import { useGetFlashcards, useGetGameQuestions, useGetBrands } from "@workspace/api-client-react";

type Mode = "brand" | "menu" | "flashcards" | "game";

interface Brand {
  id: number;
  name: string;
}

export default function Training() {
  const [mode, setMode] = useState<Mode>("brand");
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);

  const handleBrandSelect = (brand: Brand | null) => {
    setSelectedBrand(brand);
    setMode("menu");
  };

  const goBack = () => {
    if (mode === "menu") {
      setMode("brand");
      setSelectedBrand(null);
    } else if (mode === "flashcards" || mode === "game") {
      setMode("menu");
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-secondary" />
            منصة التعليم
          </h1>
          <p className="text-muted-foreground">تدرّب على أرقام قطع الغيار بطريقة تفاعلية</p>
        </div>
        {mode !== "brand" && (
          <Button variant="outline" onClick={goBack} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            {mode === "menu" ? "تغيير الماركة" : "القائمة الرئيسية"}
          </Button>
        )}
      </div>

      {selectedBrand && mode !== "brand" && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>الماركة المختارة:</span>
          <Badge variant="secondary" className="text-sm font-bold">{selectedBrand.name}</Badge>
        </div>
      )}

      {mode === "brand" && <BrandPicker onSelect={handleBrandSelect} />}
      {mode === "menu" && <TrainingMenu onSelect={setMode} />}
      {mode === "flashcards" && <FlashcardMode brandId={selectedBrand?.id} />}
      {mode === "game" && <GameMode brandId={selectedBrand?.id} />}
    </div>
  );
}

function BrandPicker({ onSelect }: { onSelect: (brand: Brand | null) => void }) {
  const { data: brands, isLoading } = useGetBrands();

  if (isLoading) {
    return (
      <div className="flex justify-center p-16">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto w-full">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary mb-1">اختر الماركة</h2>
        <p className="text-sm text-muted-foreground">حدد ماركة للتدريب عليها أو اختر الكل</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full">
        {/* All brands option */}
        <button
          onClick={() => onSelect(null)}
          className="col-span-2 sm:col-span-3 group rounded-2xl border-2 border-secondary/40 p-4 flex items-center justify-center gap-3 hover:border-secondary hover:shadow-md transition-all duration-200 bg-secondary/5 text-card-foreground"
        >
          <span className="text-lg font-bold text-secondary">جميع الماركات</span>
        </button>

        {brands?.map((brand) => (
          <button
            key={brand.id}
            onClick={() => onSelect({ id: brand.id, name: brand.name })}
            className="group rounded-2xl border-2 border-border p-4 flex items-center justify-center hover:border-secondary hover:shadow-md transition-all duration-200 bg-card text-card-foreground"
          >
            <span className="text-base font-bold group-hover:text-primary transition-colors">{brand.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TrainingMenu({ onSelect }: { onSelect: (mode: Mode) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto w-full">
      <button
        onClick={() => onSelect("flashcards")}
        data-testid="button-mode-flashcards"
        className="group rounded-2xl border-2 border-border p-8 flex flex-col items-center gap-4 hover:border-secondary hover:shadow-lg transition-all duration-200 bg-card text-card-foreground"
      >
        <div className="p-5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl group-hover:scale-110 transition-transform">
          <BookOpen className="h-10 w-10 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold mb-1">بطاقات تعليمية</h2>
          <p className="text-sm text-muted-foreground">اقلب البطاقة لتعرف رقم OEM</p>
        </div>
        <Badge variant="outline" className="text-xs">30 بطاقة</Badge>
      </button>

      <button
        onClick={() => onSelect("game")}
        data-testid="button-mode-game"
        className="group rounded-2xl border-2 border-border p-8 flex flex-col items-center gap-4 hover:border-secondary hover:shadow-lg transition-all duration-200 bg-card text-card-foreground"
      >
        <div className="p-5 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl group-hover:scale-110 transition-transform">
          <Gamepad2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold mb-1">لعبة الأكواد</h2>
          <p className="text-sm text-muted-foreground">اختر رقم OEM الصحيح في 60 ثانية</p>
        </div>
        <Badge className="text-xs bg-secondary text-secondary-foreground">10 أسئلة</Badge>
      </button>
    </div>
  );
}

function FlashcardMode({ brandId }: { brandId?: number }) {
  const { data: cards, isLoading } = useGetFlashcards({ brandId });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards?.[index];
  const total = cards?.length ?? 0;

  const next = useCallback(() => {
    setFlipped(false);
    setTimeout(() => setIndex((i) => Math.min(i + 1, total - 1)), 150);
  }, [total]);

  const prev = useCallback(() => {
    setFlipped(false);
    setTimeout(() => setIndex((i) => Math.max(i - 1, 0)), 150);
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center p-16">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="text-center p-12 text-muted-foreground">لا توجد بطاقات متاحة لهذه الماركة</div>
    );
  }

  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  return (
    <div className="flex flex-col items-center gap-8 max-w-xl mx-auto w-full">
      <div className="w-full">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>البطاقة {index + 1} من {total}</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* 3D Flip Card */}
      <div
        style={{ perspective: "1000px" }}
        className="w-full h-72 cursor-pointer select-none"
        onClick={() => setFlipped((f) => !f)}
        data-testid="flashcard-container"
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transition: "transform 0.55s cubic-bezier(0.4,0,0.2,1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            position: "relative",
            width: "100%",
            height: "100%",
          }}
        >
          {/* Front */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 bg-card border-2 border-border rounded-2xl shadow-lg p-8 flex flex-col items-center justify-center gap-4"
          >
            <Badge variant="outline" className="text-xs">{card.brandName}</Badge>
            <p className="text-4xl font-bold text-primary text-center leading-tight">
              {card.nameAr}
            </p>
            <p className="text-sm text-muted-foreground mt-2">انقر لرؤية رقم OEM</p>
          </div>

          {/* Back */}
          <div
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            className="absolute inset-0 bg-primary text-primary-foreground rounded-2xl shadow-lg p-8 flex flex-col items-center justify-center gap-3"
          >
            <p className="text-xs text-primary-foreground/60 uppercase tracking-widest">رقم OEM</p>
            <p className="text-2xl font-mono font-bold text-secondary" dir="ltr">
              {card.oemCode}
            </p>
            <div className="h-px w-16 bg-primary-foreground/20 my-1" />
            <p className="text-base font-medium">{card.models}</p>
            {card.years && card.years !== "عام" && (
              <p className="text-sm text-primary-foreground/70">{card.years}</p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-4 w-full">
        <Button variant="outline" onClick={prev} disabled={index === 0} className="gap-2 flex-1">
          <ChevronRight className="h-4 w-4" />
          السابق
        </Button>
        <Button variant="outline" onClick={next} disabled={index === total - 1} className="gap-2 flex-1">
          التالي
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function GameMode({ brandId }: { brandId?: number }) {
  const { data: questions, isLoading, refetch } = useGetGameQuestions({ brandId });
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (gameOver) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameOver]);

  const restart = async () => {
    await refetch();
    setQIndex(0);
    setScore(0);
    setSelected(null);
    setTimeLeft(60);
    setGameOver(false);
  };

  const handleAnswer = (oem: string) => {
    if (selected) return;
    setSelected(oem);
    const q = questions?.[qIndex];
    if (q && oem === q.correctOem) setScore((s) => s + 1);
    setTimeout(() => {
      if (questions && qIndex < questions.length - 1) {
        setQIndex((i) => i + 1);
        setSelected(null);
      } else {
        setGameOver(true);
      }
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-16">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const total = questions?.length ?? 0;
  const q = questions?.[qIndex];

  if (gameOver || !q) {
    return (
      <div className="flex flex-col items-center gap-8 max-w-lg mx-auto w-full">
        <Card className="w-full border-secondary/30 shadow-lg">
          <CardContent className="p-10 flex flex-col items-center gap-6">
            <div className="p-5 bg-amber-50 dark:bg-amber-900/20 rounded-full">
              <Trophy className="h-14 w-14 text-amber-500" />
            </div>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-primary mb-2">انتهت اللعبة!</h2>
              <p className="text-muted-foreground">
                {timeLeft === 0 ? "انتهى الوقت" : "أنهيت جميع الأسئلة"}
              </p>
            </div>
            <div className="text-6xl font-black text-secondary">
              {score}/{total}
            </div>
            <p className="text-muted-foreground text-sm">
              {score === total
                ? "ممتاز! أجبت على جميع الأسئلة بشكل صحيح 🎉"
                : score >= total * 0.7
                ? "أداء جيد جداً! استمر في التدريب 💪"
                : "لا تستسلم! راجع البطاقات التعليمية وحاول مرة أخرى 📚"}
            </p>
            <Button onClick={restart} className="gap-2 w-full">
              <RotateCcw className="h-4 w-4" />
              العب مرة أخرى
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = ((qIndex) / total) * 100;
  const timePercent = (timeLeft / 60) * 100;

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Trophy className="h-4 w-4 text-secondary" />
          <span className="text-secondary font-bold text-lg">{score}</span>
          <span className="text-muted-foreground">/ {total}</span>
        </div>
        <div className={`flex items-center gap-2 font-bold text-lg ${timeLeft <= 10 ? "text-red-500" : "text-primary"}`}>
          <Clock className="h-5 w-5" />
          {timeLeft}s
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${timeLeft <= 10 ? "bg-red-500" : "bg-secondary"}`}
          style={{ width: `${timePercent}%` }}
        />
      </div>

      {/* Progress */}
      <Progress value={progress} className="h-1" />

      {/* Question */}
      <Card className="border-2 border-primary/20 shadow-md">
        <CardContent className="p-8 flex flex-col items-center gap-3 text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest">
            السؤال {qIndex + 1} — {q.brandName}
          </p>
          <p className="text-3xl font-bold text-primary">{q.nameAr}</p>
          <p className="text-sm text-muted-foreground">ما هو رقم OEM الصحيح؟</p>
        </CardContent>
      </Card>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {q.options.map((opt) => {
          const isCorrect = opt === q.correctOem;
          const isSelected = opt === selected;
          const showResult = selected !== null;

          let cls = "w-full py-4 px-5 rounded-xl border-2 font-mono text-sm font-bold transition-all duration-300 flex items-center justify-between";
          if (!showResult) {
            cls += " border-border bg-card hover:border-secondary hover:shadow-md cursor-pointer";
          } else if (isCorrect) {
            cls += " border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20";
          } else if (isSelected && !isCorrect) {
            cls += " border-red-500 bg-red-50 text-red-700 dark:bg-red-900/20";
          } else {
            cls += " border-border bg-muted/30 text-muted-foreground";
          }

          return (
            <button
              key={opt}
              onClick={() => handleAnswer(opt)}
              disabled={!!selected}
              className={cls}
              dir="ltr"
            >
              <span>{opt}</span>
              {showResult && isCorrect && <CheckCircle2 className="h-5 w-5 text-green-500" />}
              {showResult && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-red-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
