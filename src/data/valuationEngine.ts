import {
  ChecklistItem,
  ComponentValuation,
  ExpertInsight,
  ValuationAssumptions,
  ValuationSummary,
} from '../types/hardware';

export const DEFAULT_ASSUMPTIONS: ValuationAssumptions = {
  usdRateToman: 292000,
  ramGb: 12,
  gpuStatus: 'unknown',
  motherboardTier: 'h81',
  monitorPanel: 'tn',
  includeCase: false,
  bundleDiscountPct: 5,
  excludedIds: [],
};

export function toToman(usd: number, rate: number): number {
  return Math.round((usd * rate) / 10000) * 10000;
}

export function formatToman(amount: number): string {
  return new Intl.NumberFormat('fa-IR').format(amount);
}

export function formatRial(toman: number): string {
  return new Intl.NumberFormat('fa-IR').format(toman * 10);
}

export function formatUsd(usd: number): string {
  return `$${usd.toFixed(1)}`;
}

export function evaluateSystem(assumptions: ValuationAssumptions): ValuationSummary {
  const ramSpecMap = {
    8: { label: '۸ گیگابایت DDR3-1600 (تک یا دوال)', buy: [3.0, 4.2], sell: [4.5, 5.8], watts: 4 },
    12: { label: '۱۲ گیگابایت DDR3 (۸+۴ گیگابایت Flex)', buy: [4.5, 6.0], sell: [6.2, 7.8], watts: 6 },
    16: { label: '۱۶ گیگابایت DDR3-1600 (۸+۸ دوال چنل)', buy: [6.5, 8.5], sell: [8.8, 11.0], watts: 6 },
  }[assumptions.ramGb];

  const mbSpecMap = {
    h81: {
      label: 'ASUS سری اقتصادی چیپست H81 (سوکت LGA 1150)',
      buy: [7.5, 10.0],
      sell: [10.3, 12.8],
      note: 'محدودیت ۲ اسلات رم و PCIe 2.0؛ بدون اسلات M.2 NVMe.',
    },
    b85: {
      label: 'ASUS سری میان‌رده چیپست B85 / H97 (سوکت LGA 1150)',
      buy: [9.5, 12.5],
      sell: [12.8, 15.8],
      note: 'دارای ۴ اسلات رم و مدار تغذیه بهتر نسبت به H81.',
    },
  }[assumptions.motherboardTier];

  const gpuSpecMap = {
    clean: {
      label: 'RX 580 8GB (کارکرد خانگی، پلمپ، دمای نرمال)',
      buy: [62.0, 70.0],
      sell: [72.0, 82.0],
      risk: 'warning' as const,
      riskNote: 'پشتیبانی درایور قدیمی (Legacy)؛ نیازمند پاور ۵۰۰ وات واقعی.',
    },
    unknown: {
      label: 'RX 580 8GB (وضعیت نامشخص / احتمال کارکرد بالا)',
      buy: [54.0, 63.0],
      sell: [64.0, 74.0],
      risk: 'warning' as const,
      riskNote: 'پرفروش‌ترین کارت ماین‌شده بازار؛ تست FurMark و بررسی بایوس الزامی است.',
    },
    mined: {
      label: 'RX 580 8GB (سابقه ماین یا نیازمند سرویس خمیر/فن)',
      buy: [42.0, 52.0],
      sell: [53.0, 62.0],
      risk: 'critical' as const,
      riskNote: 'افت قیمت جدی به‌دلیل استهلاک حافظه VRAM، خازن‌ها و فن‌ها.',
    },
  }[assumptions.gpuStatus];

  const monitorSpecMap = {
    tn: {
      label: 'مانیتور ۲۴ اینچ Acer Full HD (پنل TN اداری)',
      buy: [12.0, 15.5],
      sell: [16.0, 20.0],
      note: 'مناسب کاربری روزمره و گیم سبک؛ زاویه دید محدودتر نسبت به IPS.',
    },
    ips: {
      label: 'مانیتور ۲۴ اینچ Acer Full HD (پنل IPS یا پایه آسانسوری)',
      buy: [15.5, 19.5],
      sell: [20.5, 24.5],
      note: 'دقت رنگ و زاویه دید بهتر؛ نقدشوندگی بالاتر در بازار خانگی.',
    },
  }[assumptions.monitorPanel];

  const rawItems: Omit<ComponentValuation, 'included'>[] = [
    {
      id: 'gpu',
      name: 'کارت گرافیک RX 580 8GB',
      specLabel: gpuSpecMap.label,
      category: 'گرافیک',
      buyUsdMin: gpuSpecMap.buy[0],
      buyUsdMax: gpuSpecMap.buy[1],
      sellUsdMin: gpuSpecMap.sell[0],
      sellUsdMax: gpuSpecMap.sell[1],
      riskLevel: gpuSpecMap.risk,
      riskNote: gpuSpecMap.riskNote,
      technicalNote: 'معماری Polaris، ۸ گیگابایت GDDR5، مصرف پیک ~۱۸۵ تا ۲۱۰ وات (کانکتور 8-pin).',
      estimatedWatts: 200,
    },
    {
      id: 'monitor',
      name: 'مانیتور ۲۴ اینچ Acer',
      specLabel: monitorSpecMap.label,
      category: 'نمایشگر',
      buyUsdMin: monitorSpecMap.buy[0],
      buyUsdMax: monitorSpecMap.buy[1],
      sellUsdMin: monitorSpecMap.sell[0],
      sellUsdMax: monitorSpecMap.sell[1],
      riskLevel: 'nominal',
      riskNote: 'تست پیکسل سوخته، هاله سفید (Backlight Bleed) و سلامت پورت HDMI/DVI ضروری است.',
      technicalNote: monitorSpecMap.note,
      estimatedWatts: 0,
    },
    {
      id: 'motherboard',
      name: 'مادربرد ASUS (نسل ۴)',
      specLabel: mbSpecMap.label,
      category: 'مادربرد',
      buyUsdMin: mbSpecMap.buy[0],
      buyUsdMax: mbSpecMap.buy[1],
      sellUsdMin: mbSpecMap.sell[0],
      sellUsdMax: mbSpecMap.sell[1],
      riskLevel: 'nominal',
      riskNote: 'بررسی سلامت پین‌های سوکت LGA 1150، پورت‌های USB، صدا و اسلات PCIe.',
      technicalNote: mbSpecMap.note,
      estimatedWatts: 30,
    },
    {
      id: 'cpu',
      name: 'پردازنده Intel Core i5-4690S',
      specLabel: 'نسل ۴ هاسول، ۴ هسته / ۴ رشته، ۳.۲ تا ۳.۹ گیگاهرتز',
      category: 'پردازنده',
      buyUsdMin: 6.8,
      buyUsdMax: 8.6,
      sellUsdMin: 8.8,
      sellUsdMax: 10.6,
      riskLevel: 'warning',
      riskNote: 'نسخه کم‌مصرف (65W)؛ در بازی‌های CPU-محور جدید با RX 580 گلوگاه ایجاد می‌کند.',
      technicalNote: 'پایان عمر پلتفرم در ویندوز ۱۱ رسمی؛ مناسب کاربری روزمره، اداری و بازی‌های سبک‌تر.',
      estimatedWatts: 65,
    },
    {
      id: 'psu',
      name: 'پاور Green 430W',
      specLabel: 'منبع تغذیه ۴۳۰ وات گرین (احتمالاً سری HE / EU / EUD)',
      category: 'تغذیه',
      buyUsdMin: 4.8,
      buyUsdMax: 7.2,
      sellUsdMin: 7.4,
      sellUsdMax: 10.4,
      riskLevel: 'critical',
      riskNote: 'برای RX 580 لب‌مرز و پرریسک است؛ در صورت قدیمی بودن سری، تعویض با ۵۳۰–۵۵۰ وات توصیه می‌شود.',
      technicalNote: 'توان خروجی واقعی ریل 12V حدود ۳۶۰ تا ۳۸۰ وات؛ پلمپ بودن و تست ولتاژ زیر بار حیاتی است.',
      estimatedWatts: 0,
    },
    {
      id: 'hdd',
      name: 'هارد WD Blue 1TB',
      specLabel: 'هارد دیسک مکانیکی ۳.۵ اینچ ۱ ترابایت وسترن بلو',
      category: 'ذخیره‌سازی',
      buyUsdMin: 5.5,
      buyUsdMax: 7.2,
      sellUsdMin: 7.5,
      sellUsdMax: 9.3,
      riskLevel: 'nominal',
      riskNote: 'تنها در صورت سلامت ۱۰۰٪ (Hard Disk Sentinel) و بدون بدسکتور ارزش کامل دارد.',
      technicalNote: '۷۲۰۰ دور SATA III؛ مناسب آرشیو فایل و دیتا در کنار SSD.',
      estimatedWatts: 10,
    },
    {
      id: 'ram',
      name: `رم ${assumptions.ramGb} گیگابایت DDR3`,
      specLabel: ramSpecMap.label,
      category: 'حافظه',
      buyUsdMin: ramSpecMap.buy[0],
      buyUsdMax: ramSpecMap.buy[1],
      sellUsdMin: ramSpecMap.sell[0],
      sellUsdMax: ramSpecMap.sell[1],
      riskLevel: assumptions.ramGb === 12 ? 'warning' : 'nominal',
      riskNote:
        assumptions.ramGb === 12
          ? 'چیدمان ۸+۴ گیگابایت به صورت نامتقارن (Flex Mode) کار می‌کند و در مادربرد ۲ اسلاته جای ارتقا نمی‌گذارد.'
          : 'بررسی تطابق فرکانس و تایمینگ ماژول‌ها در بایوس.',
      technicalNote: 'حافظه DDR3 با فرکانس ۱۳۳۳ یا ۱۶۰۰ مگاهرتز؛ قیمت ماژول ۴ گیگ بسیار پایین‌تر از نصف ۸ گیگ است.',
      estimatedWatts: ramSpecMap.watts,
    },
    {
      id: 'ssd',
      name: 'حافظه SSD 128GB',
      specLabel: 'درایو حالت جامد ۲.۵ اینچ SATA با ظرفیت ۱۲۸ گیگابایت',
      category: 'ذخیره‌سازی',
      buyUsdMin: 3.1,
      buyUsdMax: 4.2,
      sellUsdMin: 4.4,
      sellUsdMax: 5.8,
      riskLevel: 'nominal',
      riskNote: 'ظرفیت ۱۲۸ گیگابایت صرفاً برای ویندوز و برنامه‌های پایه کافی است؛ درصد سلامت بررسی شود.',
      technicalNote: 'رابط SATA 6Gb/s؛ وجود SSD برای روان بودن سیستم حیاتی است.',
      estimatedWatts: 4,
    },
    {
      id: 'keyboard',
      name: 'کیبورد TSCO RGB',
      specLabel: 'صفحه‌کلید ممبرین نورپردازی‌شده تسکو (مدل اقتصادی)',
      category: 'جانبی',
      buyUsdMin: 1.4,
      buyUsdMax: 2.1,
      sellUsdMin: 2.2,
      sellUsdMax: 3.1,
      riskLevel: 'nominal',
      riskNote: 'قطعه جانبی کم‌ارزش؛ در خرید یکجا معمولاً اشانتیون یا با قیمت نمادین حساب می‌شود.',
      technicalNote: 'تست سلامت تمام کلیدها، سیم و نورپس‌زمینه.',
      estimatedWatts: 2,
    },
  ];

  if (assumptions.includeCase) {
    rawItems.push({
      id: 'case',
      name: 'قاب کیس + فن و کابل‌ها',
      specLabel: 'کیس استاندارد ATX/mATX دست‌دوم همراه خنک‌کننده ساده',
      category: 'بدنه',
      buyUsdMin: 2.0,
      buyUsdMax: 3.5,
      sellUsdMin: 3.5,
      sellUsdMax: 5.5,
      riskLevel: 'nominal',
      riskNote: 'در لیست اولیه ذکر نشده بود؛ در صورت وجود کیس گیمینگ شیشه‌ای قیمت بالاتر می‌رود.',
      technicalNote: 'گردش هوای مناسب برای دفع حرارت بالای RX 580 ضروری است.',
      estimatedWatts: 5,
    });
  }

  const items: ComponentValuation[] = rawItems.map((item) => ({
    ...item,
    included: !assumptions.excludedIds.includes(item.id),
  }));

  const activeItems = items.filter((item) => item.included);
  const rawBuyUsdMin = activeItems.reduce((sum, i) => sum + i.buyUsdMin, 0);
  const rawBuyUsdMax = activeItems.reduce((sum, i) => sum + i.buyUsdMax, 0);

  const discountFactor = 1 - assumptions.bundleDiscountPct / 100;
  const finalBuyUsdMin = rawBuyUsdMin * discountFactor;
  const finalBuyUsdMax = rawBuyUsdMax * discountFactor;

  const sellUsdMin = activeItems.reduce((sum, i) => sum + i.sellUsdMin, 0);
  const sellUsdMax = activeItems.reduce((sum, i) => sum + i.sellUsdMax, 0);

  const buyTomanMin = toToman(finalBuyUsdMin, assumptions.usdRateToman);
  const buyTomanMax = toToman(finalBuyUsdMax, assumptions.usdRateToman);
  const sellTomanMin = toToman(sellUsdMin, assumptions.usdRateToman);
  const sellTomanMax = toToman(sellUsdMax, assumptions.usdRateToman);

  const estimatedPeakWatts = activeItems.reduce((sum, i) => sum + i.estimatedWatts, 0);
  const psuActive = activeItems.some((i) => i.id === 'psu');
  const gpuActive = activeItems.some((i) => i.id === 'gpu');
  const psuRatedWatts = 430;
  const psuWarningActive = psuActive && gpuActive;

  const psuHeadroomNote = psuWarningActive
    ? `مصرف پیک تخمینی قطعات ~${estimatedPeakWatts} وات است؛ پاور ۴۳۰ وات مستعمل روی ریل ۱۲ ولت حاشیه امن ندارد.`
    : `مصرف پیک تخمینی قطعات فعال ~${estimatedPeakWatts} وات برآورد می‌شود.`;

  const insights = buildInsights(
    assumptions,
    buyTomanMin,
    buyTomanMax,
    sellTomanMin,
    sellTomanMax,
    finalBuyUsdMin,
    finalBuyUsdMax,
    sellUsdMin,
    sellUsdMax,
    estimatedPeakWatts
  );

  return {
    items,
    rawBuyUsdMin,
    rawBuyUsdMax,
    finalBuyUsdMin,
    finalBuyUsdMax,
    sellUsdMin,
    sellUsdMax,
    buyTomanMin,
    buyTomanMax,
    sellTomanMin,
    sellTomanMax,
    estimatedPeakWatts,
    psuRatedWatts,
    psuHeadroomNote,
    psuWarningActive,
    insights,
  };
}

function buildInsights(
  assumptions: ValuationAssumptions,
  buyTomanMin: number,
  buyTomanMax: number,
  sellTomanMin: number,
  sellTomanMax: number,
  buyUsdMin: number,
  buyUsdMax: number,
  sellUsdMin: number,
  sellUsdMax: number,
  peakWatts: number
): ExpertInsight[] {
  const gpuText =
    assumptions.gpuStatus === 'mined'
      ? 'وضعیت کارت با فرض سابقه ماین/سرویس لحاظ شده که افت شدید ارزش خرید و فروش ایجاد می‌کند.'
      : assumptions.gpuStatus === 'clean'
        ? 'با فرض سلامت پلمپ و استفاده خانگی، RX 580 8GB در سقف بازار معامله می‌شود.'
        : 'به‌دلیل مشخص نبودن سابقه ماین RX 580 8GB، ارزش‌گذاری محتاطانه میانه در نظر گرفته شده است.';

  return [
    {
      id: 'engineer',
      roleTitle: 'مهندس کامپیوتر',
      groupLabel: 'تحلیل فنی و سازگاری',
      summary:
        'پلتفرم نسل ۴ اینتل (LGA 1150) با وجود قدیمی بودن، برای کاربری اداری، وب‌گردی و گیمینگ سبک Full HD همچنان هم‌خوانی پایه دارد؛ اما دو ایراد مهندسی جدی در این ترکیب دیده می‌شود.',
      keyPoints: [
        `نارسایی توان پاور: پردازنده Core i5-4690S کم‌مصرف (۶۵ وات) است، اما کارت RX 580 8GB در پیک بازی تا ۲۰۰ وات مصرف دارد و مجموع مصرف سیستم (~${peakWatts} وات) برای پاور Green 430W قدیمی لب‌مرز و ناامن است (نیاز واقعی: ۵۰۰ تا ۵۵۰ وات با کانکتور 8-pin استاندارد).`,
        assumptions.ramGb === 12
          ? 'چیدمان رم ۱۲ گیگابایت (۸+۴) به‌صورت Flex Mode کار می‌کند؛ در مادربرد H81 دو اسلاته، برای ارتقا به ۱۶ گیگابایت ناچار به فروش ماژول ۴ گیگ هستید.'
          : `ظرفیت رم روی ${assumptions.ramGb} گیگابایت DDR3 تنظیم شده که برای پلتفرم LGA 1150 وضعیت پایداری دارد.`,
        'گلوگاه پردازنده و حافظه: ۴ هسته / ۴ رشته نسل ۴ در بازی‌های جدیدتر مانع رسیدن RX 580 به حداکثر فریم می‌شود و SSD ۱۲۸ گیگابایتی تنها ظرفیت سیستم‌عامل و یکی دو نرم‌افزار را دارد.',
      ],
      verdictBadgeText: 'نیازمند ارتقای پاور',
      verdictTone: 'warning',
    },
    {
      id: 'hardware',
      roleTitle: 'متخصص سخت‌افزارشناسی',
      groupLabel: 'ریسک استهلاک و عیب‌یابی',
      summary:
        'مهم‌ترین ریسک فنی کل سیستم، کارت گرافیک RX 580 8GB و منبع تغذیه ۴۳۰ وات مستعمل است؛ هر دو قطعه بیشترین سهم خرابی پنهان در معاملات دست‌دوم ایران را دارند.',
      keyPoints: [
        `کارت RX 580 8GB (معماری Polaris): پرماین‌ترین کارت بازار ایران است و پشتیبانی درایور رسمی AMD برای آن متوقف شده. ${gpuText}`,
        'خازن‌های پاور Green 430W پس از ۷ تا ۱۰ سال کارکرد دچار افت ظرفیت و ریپل ولتاژ می‌شوند؛ روی سیستم دارای کارت ۱۸۵ واتی، احتمال ریستارت ناگهانی زیر بار گرافیکی وجود دارد.',
        'سلامت هارد WD Blue 1TB و SSD 128GB باید با نرم‌افزارهای تست SMART بررسی شود؛ مانیتور ۲۴ اینچ Acer نیز مستعد پیکسل‌سوختگی، زردی پنل یا خرابی بک‌لایت است.',
      ],
      verdictBadgeText: assumptions.gpuStatus === 'mined' ? 'ریسک استهلاک بالا' : 'تست سنگین الزامی',
      verdictTone: assumptions.gpuStatus === 'mined' ? 'critical' : 'warning',
    },
    {
      id: 'importer',
      roleTitle: 'دلال و واردکننده قطعات',
      groupLabel: 'عرضه و بازار استوک',
      summary:
        'در بازار وارداتی و استوک تهران (ولیعصر/ایران)، قطعات نسل ۴ اینتل و مانیتورهای استوک ۲۴ اینچ وفور بالایی دارند، اما RX 580 8GB تمیز به دلیل نسبت قیمت به عملکرد همچنان قطعه کلیدی و پول‌ساز این کیس است.',
      keyPoints: [
        'نرخ جایگزینی: باندل نسل ۴ بدون گرافیک قیمت پایینی دارد زیرا کیس‌های استوک اداری HP و Dell نسل ۴ و ۶ وارداتی رقابت شدیدی با آن دارند.',
        'حدود ۵۰ تا ۵۵ درصد کل ارزش ریالی این مجموعه فقط مربوط به کارت RX 580 8GB است؛ نوسان قیمت تکی این کارت کل معامله را جابه‌جا می‌کند.',
        'مانیتور استوک ۲۴ اینچ برند Acer بسته به پنل (TN یا IPS) و پایه فابریک، با حاشیه سود ثابت و عرضه فراوان در بازار یافت می‌شود.',
      ],
      verdictBadgeText: '۵۰٪ ارزش در گرافیک',
      verdictTone: 'nominal',
    },
    {
      id: 'fx',
      roleTitle: 'صراف و تحلیل‌گر نرخ ارز',
      groupLabel: 'مبنای تسعیر دلار و تومان',
      summary: `بر اساس نرخ مرجع تنظیم‌شده (${formatToman(assumptions.usdRateToman)} تومان به ازای هر دلار)، ارزش واقعی مجموعه بر پایه فرمول قیمت دلاری بازار دست‌دوم × نرخ آزاد محاسبه شده است.`,
      keyPoints: [
        `فرمول تبدیل: ارزش تومانی = ارزش دلاری قطعه × ${formatToman(assumptions.usdRateToman)} (و معادل ریالی = مبلغ تومان × ۱۰).`,
        `ارزش دلاری کل خرید: ${formatUsd(buyUsdMin)} تا ${formatUsd(buyUsdMax)} (معادل ${formatToman(buyTomanMin)} تا ${formatToman(buyTomanMax)} تومان).`,
        `ارزش دلاری کل فروش مصرف‌کننده: ${formatUsd(sellUsdMin)} تا ${formatUsd(sellUsdMax)} (معادل ${formatToman(sellTomanMin)} تا ${formatToman(sellTomanMax)} تومان).`,
      ],
      verdictBadgeText: `مبنا: ${formatToman(assumptions.usdRateToman)} ت`,
      verdictTone: 'nominal',
    },
    {
      id: 'buyer',
      roleTitle: 'خریدار حرفه‌ای',
      groupLabel: 'چانه‌زنی و حفظ سرمایه',
      summary:
        'با توجه به ریسک ماین شدن RX 580، کم بودن توان پاور ۴۳۰ وات، نداشتن کارتن/گارانتی و نامتقارن بودن رم ۱۲ گیگ، خریدار حرفه‌ای باید هزینه اصلاح پاور و ریسک تست را از قیمت کسر کند.',
      keyPoints: [
        `با اعمال ${assumptions.bundleDiscountPct}٪ تخفیف خرید یکجا، کف و سقف خرید منطقی بین ${formatToman(buyTomanMin)} تا ${formatToman(buyTomanMax)} تومان قرار می‌گیرد.`,
        'هزینه پنهان خریدار: تعویض پاور ۴۳۰ با ۵۳۰ وات (~۱.۵ تا ۲ میلیون تومان مابه‌التفاوت)، تعویض خمیر سیلیکون گرافیک و پردازنده، و در صورت نبود قاب کیس، تهیه کیس مناسب.',
        'نکته مذاکره: فروشنده معمولاً قیمت قطعات را جداگانه جمع می‌زند؛ تکیه روی ناسازگاری توان پاور با گرافیک و ریسک نسل ۴ بهترین ابزار برای رسیدن به کف خرید است.',
      ],
      verdictBadgeText: 'خرید هوشمند با کسر ریسک',
      verdictTone: 'nominal',
    },
    {
      id: 'seller',
      roleTitle: 'فروشنده لوازم کامپیوتری',
      groupLabel: 'فروش خرده‌فروشی و دیوار',
      summary:
        'فروشنده برای مصرف‌کننده نهایی روی آماده به‌کار بودن سیستم (همراه مانیتور ۲۴ اینچ، کیبورد RGB و SSD) مانور می‌دهد که سرعت فروش در دیوار و مغازه را بالا می‌برد.',
      keyPoints: [
        `قیمت فروش منصفانه به مصرف‌کننده در صورت سلامت کامل قطعات بین ${formatToman(sellTomanMin)} تا ${formatToman(sellTomanMax)} تومان است.`,
        'نقدشوندگی سریع: در آگهی یکجا، قرار دادن بازه میانی (حدود ۱۰ درصد پایین‌تر از سقف تک‌فروشی) بیشترین تماس را از خریداران گیم سبک و دانشجویی جذب می‌کند.',
        'برای گرفتن سقف قیمت از مصرف‌کننده، ارائه ۲۴ تا ۴۸ ساعت مهلت تست مکتوب و اسکرین‌شات تست دما (FurMark و Sentinel) ضروری است.',
      ],
      verdictBadgeText: 'نقدشوندگی متوسط به بالا',
      verdictTone: 'nominal',
    },
    {
      id: 'lead',
      roleTitle: 'کارشناس ارشد قیمت‌گذاری',
      groupLabel: 'جمع‌بندی نهایی تیم',
      summary:
        'جمع‌بندی کل تیم نشان می‌دهد ارزش معامله به‌شدت وابسته به سلامت کارت RX 580 8GB است. بدون تست دما و سلامت دیسک‌ها، معامله در سقف قیمت به‌صرفه نیست.',
      keyPoints: [
        `بازه خرید پیشنهادی (خریدار / مغازه‌دار): ${formatToman(buyTomanMin)} تا ${formatToman(buyTomanMax)} تومان (${formatUsd(buyUsdMin)} تا ${formatUsd(buyUsdMax)}).`,
        `بازه فروش مصرف‌کننده نهایی (دیوار / پکیج کامل): ${formatToman(sellTomanMin)} تا ${formatToman(sellTomanMax)} تومان (${formatUsd(sellUsdMin)} تا ${formatUsd(sellUsdMax)}).`,
        'شرط اول معامله امن: کارت RX 580 8GB با تست ۱۵ دقیقه‌ای FurMark زیر ۷۸ درجه بماند و خریدار بلافاصله بعد از خرید پاور ۴۳۰ را با مدل ۵۰۰–۵۵۰ وات جایگزین کند.',
      ],
      verdictBadgeText: 'جمع‌بندی آماده معامله',
      verdictTone: 'nominal',
    },
  ];
}

export const PRE_DEAL_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk-gpu',
    component: 'کارت گرافیک RX 580 8GB',
    checkTitle: 'تست فشار ۱۵ دقیقه‌ای + بررسی بایوس اصلی',
    toolOrMethod: 'FurMark + GPU-Z + TechPowerUp BIOS',
    passCriteria: 'دمای هسته زیر ۷۸ درجه، بدون آرتیفکت و افت فرکانس، بایوس گیمینگ فابریک.',
    severity: 'essential',
  },
  {
    id: 'chk-psu',
    component: 'پاور Green 430W',
    checkTitle: 'بررسی پلمپ بدنه، کانکتور ۸ پین و افت ولتاژ زیر بار',
    toolOrMethod: 'HWInfo64 (ریل +12V) یا تستر پاور',
    passCriteria: 'ولتاژ ریل ۱۲ ولت بین ۱۱.۴ تا ۱۲.۶ ولت بماند و سیستم زیر تست ترکیبی ریستارت نشود.',
    severity: 'essential',
  },
  {
    id: 'chk-storage',
    component: 'هارد WD Blue 1TB و SSD 128GB',
    checkTitle: 'سلامت سکتورها و عمر باقی‌مانده فلش SSD',
    toolOrMethod: 'Hard Disk Sentinel + CrystalDiskInfo',
    passCriteria: 'سلامت هارد ۱۰۰٪ بدون Bad Sector؛ سلامت SSD بالای ۸۰٪.',
    severity: 'essential',
  },
  {
    id: 'chk-monitor',
    component: 'مانیتور ۲۴ اینچ Acer',
    checkTitle: 'تست پیکسل سوخته، لکه نوری و پورت ورودی',
    toolOrMethod: 'Eizo Monitor Test (صفحه مشکی، سفید، قرمز، آبی)',
    passCriteria: 'بدون خط عمودی، لکه شدید فشار یا پرش تصویر در فرکانس ۶۰ هرتز.',
    severity: 'recommended',
  },
  {
    id: 'chk-mb-ram',
    component: 'مادربرد ASUS + رم ۱۲ گیگابایت',
    checkTitle: 'شناسایی کامل ظرفیت رم و تست پورت‌های مادربرد',
    toolOrMethod: 'CPU-Z + تست تمام پورت‌های USB / LAN / صدا',
    passCriteria: 'شناسایی کامل ۱۲ گیگابایت با فرکانس ۱۶۰۰ و سلامت تمام پورت‌ها.',
    severity: 'recommended',
  },
];
