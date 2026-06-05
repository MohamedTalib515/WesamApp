import { db } from "@workspace/db";
import { brandsTable, partsTable, branchesTable } from "@workspace/db";
import { isNull, or, eq } from "drizzle-orm";
import { logger } from "./lib/logger";

const BRANDS = [
  { name: "هوندا", slug: "honda", icon: "H" },
  { name: "تويوتا", slug: "toyota", icon: "T" },
  { name: "مازدا", slug: "mazda", icon: "M" },
  { name: "نيسان", slug: "nissan", icon: "N" },
  { name: "ايسوزو", slug: "isuzu", icon: "I" },
];

type PartSeed = {
  nameAr: string;
  oemCode: string;
  brandSlug: string;
  models: string;
  years: string;
  category: string;
  warehouseLocation: string;
};

const HONDA_PARTS: PartSeed[] = [
  // قربة هواء فوق — Air intake hose upper (similar parts — different years)
  { nameAr: "قربة هواء فوق", oemCode: "C-17201-5A2-A00", brandSlug: "honda", models: "اكورد", years: "2015", category: "محرك", warehouseLocation: "A-1" },
  { nameAr: "قربة هواء فوق", oemCode: "C-17201-PAA-A00", brandSlug: "honda", models: "اكورد", years: "1998", category: "محرك", warehouseLocation: "A-1" },
  { nameAr: "قربة هواء فوق", oemCode: "C-17201-R40-A00", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "محرك", warehouseLocation: "A-1" },
  { nameAr: "قربة هواء فوق", oemCode: "C-17201-RAA-A00", brandSlug: "honda", models: "اكورد", years: "2003-2007", category: "محرك", warehouseLocation: "A-1" },

  // قربة هواء تحت — Air intake hose lower (similar parts)
  { nameAr: "قربة هواء تحت", oemCode: "C-17230-5A2-A00", brandSlug: "honda", models: "اكورد", years: "2015", category: "محرك", warehouseLocation: "A-2" },
  { nameAr: "قربة هواء تحت", oemCode: "C-17230-6A0-A01", brandSlug: "honda", models: "اكورد", years: "2018-2020", category: "محرك", warehouseLocation: "A-2" },
  { nameAr: "قربة هواء تحت", oemCode: "C-17230-R40-A01", brandSlug: "honda", models: "اكورد", years: "2008-2011", category: "محرك", warehouseLocation: "A-2" },
  { nameAr: "قربة هواء تحت", oemCode: "C-17230-RAA-A01", brandSlug: "honda", models: "اكورد", years: "2003-2007", category: "محرك", warehouseLocation: "A-2" },
  { nameAr: "قربة هواء تحت", oemCode: "C-17230-RNA-A00", brandSlug: "honda", models: "سيفيك", years: "2006", category: "محرك", warehouseLocation: "A-2" },

  // فلتر زيت — Oil filter bracket/rubber
  { nameAr: "وجة فلتر زيت", oemCode: "C-15302-5G0-A00", brandSlug: "honda", models: "اكورد", years: "2013-2017", category: "محرك", warehouseLocation: "A-3" },
  { nameAr: "ربل فلتر زيت", oemCode: "C-15815-R40-A01", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "محرك", warehouseLocation: "A-3" },
  { nameAr: "ربل فلتر زيت", oemCode: "C-15815-RAA-A02", brandSlug: "honda", models: "اكورد", years: "2003-2005", category: "محرك", warehouseLocation: "A-3" },
  { nameAr: "وجة فتيل زيت", oemCode: "C-15825-R40-A00", brandSlug: "honda", models: "اكورد", years: "2008", category: "محرك", warehouseLocation: "A-4" },
  { nameAr: "وجة فتيل زيت", oemCode: "C-15825-RAA-A01", brandSlug: "honda", models: "اكورد", years: "2003", category: "محرك", warehouseLocation: "A-4" },
  { nameAr: "حساس زيت مكينة", oemCode: "C-15830-RBB-A00", brandSlug: "honda", models: "اكورد", years: "2003-2012", category: "محرك", warehouseLocation: "A-5" },
  { nameAr: "غطاء زيت هوندا", oemCode: "C-15610-P5G-000", brandSlug: "honda", models: "هوندا عام", years: "عام", category: "محرك", warehouseLocation: "A-6" },

  // ردياتر ماء — Radiator (similar parts — different models)
  { nameAr: "ردياتر ماء", oemCode: "C-19010-5A2-A51", brandSlug: "honda", models: "اكورد", years: "2015", category: "تبريد", warehouseLocation: "B-1" },
  { nameAr: "ردياتر ماء", oemCode: "C-19010-5BA-A01", brandSlug: "honda", models: "سيفيك", years: "2016", category: "تبريد", warehouseLocation: "B-1" },
  { nameAr: "ردياتر ماء", oemCode: "C-19010-RDA-A51", brandSlug: "honda", models: "CRV", years: "2003-2007", category: "تبريد", warehouseLocation: "B-1" },
  { nameAr: "ردياتر ماء", oemCode: "C-19010-RV0-A51", brandSlug: "honda", models: "اوديسي", years: "2011-2014", category: "تبريد", warehouseLocation: "B-1" },

  // قربة ردياتر — Radiator hose (similar parts)
  { nameAr: "قربة ردياتر", oemCode: "C-19101-5A2-A00", brandSlug: "honda", models: "اكورد", years: "2015", category: "تبريد", warehouseLocation: "B-2" },
  { nameAr: "قربة ردياتر", oemCode: "C-19101-R40-A00", brandSlug: "honda", models: "اكورد", years: "2008", category: "تبريد", warehouseLocation: "B-2" },
  { nameAr: "قربة ردياتر", oemCode: "C-19101-RAA-A01", brandSlug: "honda", models: "اكورد", years: "2003-2007", category: "تبريد", warehouseLocation: "B-2" },
  { nameAr: "قربة ردياتر", oemCode: "C-19101-RNA-A01", brandSlug: "honda", models: "سيفيك", years: "2006", category: "تبريد", warehouseLocation: "B-2" },

  // مروحة ردياتر — Radiator fan
  { nameAr: "مروحة ردياتر كامل", oemCode: "C-19030-6A0-A01", brandSlug: "honda", models: "اكورد", years: "2018", category: "تبريد", warehouseLocation: "B-3" },

  // كشاف خلفي — Tail light (similar parts — same model different years)
  { nameAr: "كشاف خلفي", oemCode: "C-33900-SDC-A00", brandSlug: "honda", models: "اكورد", years: "2006", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-T2A-A00", brandSlug: "honda", models: "اكورد", years: "2013", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-T2F-A00", brandSlug: "honda", models: "اكورد", years: "2017", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-TA0-A01", brandSlug: "honda", models: "اكورد", years: "2008-2010", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-TA0-A10", brandSlug: "honda", models: "اكورد", years: "2011-2012", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-TVA-F00", brandSlug: "honda", models: "اكورد", years: "2021", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-TET-A01", brandSlug: "honda", models: "سيفيك", years: "2016-2018", category: "مصابيح", warehouseLocation: "C-1" },
  { nameAr: "كشاف خلفي", oemCode: "C-33900-T2J-A01", brandSlug: "honda", models: "اكورد", years: "2015", category: "مصابيح", warehouseLocation: "C-1" },

  // اسطب خلف يمي — Rear right tail light
  { nameAr: "اسطب خلف يمي", oemCode: "C-33500-T2A-A51", brandSlug: "honda", models: "اكورد", years: "2017", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33500-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018-2020", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33501-S84-G01", brandSlug: "honda", models: "اكورد", years: "1998", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33501-SDA-B01", brandSlug: "honda", models: "اكورد", years: "2003-2005", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33501-SDA-H12", brandSlug: "honda", models: "اكورد", years: "2006-2007", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33501-SZA-A01", brandSlug: "honda", models: "بايلوت", years: "2013", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33500-TEX-Y01", brandSlug: "honda", models: "سيفيك", years: "2016-2017", category: "مصابيح", warehouseLocation: "C-2" },
  { nameAr: "اسطب خلف يمي", oemCode: "C-33500-TR0-A01", brandSlug: "honda", models: "سيفيك", years: "2013", category: "مصابيح", warehouseLocation: "C-2" },

  // اسطب خلف يسار — Rear left tail light
  { nameAr: "اسطب خلف يسار", oemCode: "C-33550-T2A-A51", brandSlug: "honda", models: "اكورد", years: "2017", category: "مصابيح", warehouseLocation: "C-3" },
  { nameAr: "اسطب خلف يسار", oemCode: "C-33550-TEX-Y01", brandSlug: "honda", models: "سيفيك", years: "2016-2018", category: "مصابيح", warehouseLocation: "C-3" },
  { nameAr: "اسطب خلف يسار", oemCode: "C-33550-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018", category: "مصابيح", warehouseLocation: "C-3" },
  { nameAr: "اسطب خلف يسار", oemCode: "C-33551-SDA-B01", brandSlug: "honda", models: "اكورد", years: "2003-2005", category: "مصابيح", warehouseLocation: "C-3" },

  // اسطب شنطة — Trunk lights
  { nameAr: "اسطب شنطة يمي", oemCode: "C-34150-T2A-Y01", brandSlug: "honda", models: "اكورد", years: "2013", category: "مصابيح", warehouseLocation: "C-4" },
  { nameAr: "اسطب شنطة يمي", oemCode: "C-34150-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018", category: "مصابيح", warehouseLocation: "C-4" },
  { nameAr: "اسطب شنطة يمي", oemCode: "C-34150-S84-A01", brandSlug: "honda", models: "اكورد", years: "1998-2002", category: "مصابيح", warehouseLocation: "C-4" },
  { nameAr: "اسطب شنطة يسار", oemCode: "C-34156-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018", category: "مصابيح", warehouseLocation: "C-5" },
  { nameAr: "اسطب شنطة يسار", oemCode: "C-34156-SDA-B01", brandSlug: "honda", models: "اكورد", years: "2003", category: "مصابيح", warehouseLocation: "C-5" },

  // عاكس — Reflector
  { nameAr: "عاكس خلف", oemCode: "C-33505-T2A-A01", brandSlug: "honda", models: "اكورد", years: "2013", category: "مصابيح", warehouseLocation: "C-6" },
  { nameAr: "عاكس خلف", oemCode: "C-33505-T2F-A11", brandSlug: "honda", models: "اكورد", years: "2017", category: "مصابيح", warehouseLocation: "C-6" },
  { nameAr: "عاكس صدام خلف", oemCode: "C-33505-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018-2020", category: "مصابيح", warehouseLocation: "C-6" },

  // شبك صدام — Front grille (similar parts — same model different years)
  { nameAr: "شبك صدام", oemCode: "C-71121-SDA-A00", brandSlug: "honda", models: "اكورد", years: "2006-2007", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-T2A-A00", brandSlug: "honda", models: "اكورد", years: "2013-2014", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-T2F-A00", brandSlug: "honda", models: "اكورد", years: "2017", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-TA0-A00", brandSlug: "honda", models: "اكورد", years: "2008-2010", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-TVA-A01", brandSlug: "honda", models: "اكورد", years: "2018-2019", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-TVA-F00", brandSlug: "honda", models: "اكورد", years: "2021", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-TBA-A50", brandSlug: "honda", models: "سيفيك", years: "2020", category: "هيكل", warehouseLocation: "D-1" },
  { nameAr: "شبك صدام", oemCode: "C-71121-SNB-A90", brandSlug: "honda", models: "سيفيك", years: "2009-2011", category: "هيكل", warehouseLocation: "D-1" },

  // جرس صدام — Front bumper
  { nameAr: "جرس صدام", oemCode: "C-71130-SDA-A01", brandSlug: "honda", models: "اكورد", years: "2003-2007", category: "هيكل", warehouseLocation: "D-2" },
  { nameAr: "جرس صدام", oemCode: "C-71130-SNA-A01", brandSlug: "honda", models: "سيفيك", years: "2006-2008", category: "هيكل", warehouseLocation: "D-2" },
  { nameAr: "جرس صدام", oemCode: "C-71130-T2J-H00", brandSlug: "honda", models: "اكورد", years: "2015", category: "هيكل", warehouseLocation: "D-2" },
  { nameAr: "جرس صدام", oemCode: "C-71130-TA0-A00", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "هيكل", warehouseLocation: "D-2" },
  { nameAr: "جرس صدام", oemCode: "C-71130-TVA-H00", brandSlug: "honda", models: "اكورد", years: "2018", category: "هيكل", warehouseLocation: "D-2" },
  { nameAr: "جرس صدام", oemCode: "C-71130-TVE-H00", brandSlug: "honda", models: "اكورد", years: "2018-2019", category: "هيكل", warehouseLocation: "D-2" },

  // عضمة شمعة — Headlight bracket
  { nameAr: "عضمة شمعة يمي", oemCode: "C-71140-T2A-A01", brandSlug: "honda", models: "اكورد", years: "2013-2017", category: "هيكل", warehouseLocation: "D-3" },
  { nameAr: "عضمة شمعة يمي", oemCode: "C-71140-TA0-A01", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "هيكل", warehouseLocation: "D-3" },
  { nameAr: "عضمة شمعة يمي", oemCode: "C-71140-TVE-H00", brandSlug: "honda", models: "اكورد", years: "2018-2019", category: "هيكل", warehouseLocation: "D-3" },
  { nameAr: "عضمة شمعة يسار", oemCode: "C-71190-T2A-A01", brandSlug: "honda", models: "اكورد", years: "2013-2017", category: "هيكل", warehouseLocation: "D-3" },
  { nameAr: "عضمة شمعة يسار", oemCode: "C-71190-TA0-A01", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "هيكل", warehouseLocation: "D-3" },
  { nameAr: "عضمة شمعة يسار", oemCode: "C-71190-TVE-A00", brandSlug: "honda", models: "اكورد", years: "2018-2019", category: "هيكل", warehouseLocation: "D-3" },

  // شبك خلف — Rear grille
  { nameAr: "شبك صدام تحت", oemCode: "C-71102-SDA-A00", brandSlug: "honda", models: "اكورد", years: "2006-2007", category: "هيكل", warehouseLocation: "D-4" },
  { nameAr: "شبك صدام تحت", oemCode: "C-71111-TVA-A90", brandSlug: "honda", models: "اكورد", years: "2018", category: "هيكل", warehouseLocation: "D-4" },
  { nameAr: "شبك صدام تحت", oemCode: "C-71111-TVA-F00", brandSlug: "honda", models: "اكورد", years: "2021", category: "هيكل", warehouseLocation: "D-4" },
  { nameAr: "شبك صدام تحت", oemCode: "C-71102-TBA-A10", brandSlug: "honda", models: "سيفيك", years: "2016", category: "هيكل", warehouseLocation: "D-4" },

  // مساعد — Shock absorber
  { nameAr: "مساعد امامي يمي", oemCode: "C-51611-T2A-325", brandSlug: "honda", models: "اكورد", years: "2013-2017", category: "تعليق", warehouseLocation: "G-1" },
  { nameAr: "مساعد امامي يمي", oemCode: "C-51611-TA0-A12", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "تعليق", warehouseLocation: "G-1" },
  { nameAr: "مساعد امامي يسار", oemCode: "C-51621-T2A-315", brandSlug: "honda", models: "اكورد", years: "2013-2017", category: "تعليق", warehouseLocation: "G-1" },
  { nameAr: "مساعد امامي يسار", oemCode: "C-51621-TA0-A12", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "تعليق", warehouseLocation: "G-1" },
  { nameAr: "مساعد خلفي", oemCode: "C-52611-T2A-A03", brandSlug: "honda", models: "اكورد", years: "2008-2017", category: "تعليق", warehouseLocation: "G-2" },

  // مقص — Wishbone/Control arm
  { nameAr: "مقص خلف", oemCode: "C-52375-SDA-A00", brandSlug: "honda", models: "اكورد", years: "2003-2007", category: "تعليق", warehouseLocation: "G-3" },
  { nameAr: "مقص خلف يمي", oemCode: "C-52510-TA0-A00", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "تعليق", warehouseLocation: "G-3" },
  { nameAr: "مقص تحت", oemCode: "C-51350-SNA-A01", brandSlug: "honda", models: "سيفيك", years: "2006-2010", category: "تعليق", warehouseLocation: "G-4" },

  // مجموعة قزاز — Window switch group
  { nameAr: "مجموعة قزاز", oemCode: "C-35750-SDA-H21", brandSlug: "honda", models: "اكورد", years: "2003-2007", category: "كهرباء", warehouseLocation: "E-1" },
  { nameAr: "مجموعة قزاز", oemCode: "C-35750-SNA-H51", brandSlug: "honda", models: "سيفيك", years: "2006-2010", category: "كهرباء", warehouseLocation: "E-1" },
  { nameAr: "مجموعة قزاز", oemCode: "C-35750-T2A-H11", brandSlug: "honda", models: "اكورد", years: "2013", category: "كهرباء", warehouseLocation: "E-1" },
  { nameAr: "مجموعة قزاز", oemCode: "C-35750-TB0-H21", brandSlug: "honda", models: "اكورد", years: "2008", category: "كهرباء", warehouseLocation: "E-1" },

  // حساس صدام — Bumper sensor
  { nameAr: "حساس صدام", oemCode: "C-39680-TV0-E00", brandSlug: "honda", models: "اكورد", years: "2018-2019", category: "كهرباء", warehouseLocation: "E-2" },

  // جرم مكيف — AC compressor bracket
  { nameAr: "جرم مكيف", oemCode: "C-38615-5A2-A01", brandSlug: "honda", models: "اكورد", years: "2015", category: "تكييف", warehouseLocation: "E-3" },
  { nameAr: "جرم مروحة مكيف", oemCode: "C-38615-5G0-A01", brandSlug: "honda", models: "اكورد", years: "2008-2012", category: "تكييف", warehouseLocation: "E-3" },
];

const TOYOTA_PARTS: PartSeed[] = [
  { nameAr: "دودة دركسون", oemCode: "44250-32030", brandSlug: "toyota", models: "كامري", years: "1998-2006", category: "تعليق", warehouseLocation: "F-1" },
  { nameAr: "دودة دركسون", oemCode: "45510-06041", brandSlug: "toyota", models: "كامري", years: "عام", category: "تعليق", warehouseLocation: "F-1" },
  { nameAr: "دودة دركسون", oemCode: "45510-12450", brandSlug: "toyota", models: "كرولا", years: "2008-2012", category: "تعليق", warehouseLocation: "F-1" },
  { nameAr: "دودة دركسون", oemCode: "45510-52140", brandSlug: "toyota", models: "RAV4", years: "عام", category: "تعليق", warehouseLocation: "F-1" },
  { nameAr: "دودة عجل", oemCode: "44250-32030", brandSlug: "toyota", models: "افالون", years: "2003", category: "تعليق", warehouseLocation: "F-2" },
];

export async function seedDatabase(): Promise<void> {
  try {
    const existingBrands = await db.select().from(brandsTable);
    if (existingBrands.length > 0) {
      logger.info("Database already seeded — skipping brands");
    } else {
      await db.insert(brandsTable).values(BRANDS);
      logger.info("Seeded brands");
    }

    const existingParts = await db.select().from(partsTable).limit(1);
    if (existingParts.length > 0) {
      logger.info("Database already seeded — skipping parts");
      return;
    }

    const brands = await db.select().from(brandsTable);
    const brandMap = new Map<string, number>(brands.map((b: { slug: string; id: number }) => [b.slug, b.id]));

    const allParts = [...HONDA_PARTS, ...TOYOTA_PARTS];
    const partsToInsert = allParts
      .map((p) => {
        const brandId = brandMap.get(p.brandSlug);
        if (!brandId) return null;
        return {
          nameAr: p.nameAr,
          oemCode: p.oemCode,
          brandId,
          models: p.models,
          years: p.years,
          category: p.category,
          warehouseLocation: p.warehouseLocation,
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);

    await db.insert(partsTable).values(partsToInsert);
    logger.info({ count: partsToInsert.length }, "Seeded parts");

    const existingBranches = await db.select().from(branchesTable);
    if (existingBranches.length > 0) {
      logger.info("Branches already seeded — backfilling mapsUrl where missing");
      await db.update(branchesTable)
        .set({ mapsUrl: "https://www.google.com/maps/search/?api=1&query=قطع+غيار+السيارات" })
        .where(or(isNull(branchesTable.mapsUrl), eq(branchesTable.mapsUrl, "")));
    }
  } catch (err) {
    logger.error({ err }, "Seed failed");
  }
}
