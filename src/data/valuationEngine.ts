import {
  ChecklistItem,
  EvaluatedPartRow,
  ExpertInsight,
  PartCondition,
  SelectedPartRow,
  ValuationSettings,
  ValuationSummary,
} from '../types/hardware';
import { HARDWARE_CATALOG } from './hardwareCatalog';

export const DEFAULT_SETTINGS: ValuationSettings = {
  usdRateInput: '',
  usdRateToman: null,
  bundleDiscountPct: 5,
};

export function normalizeDigits(input: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)))
    .replace(/[^0-9]/g, '');
}

export function parseUsdRate(rawInput: string): number | null {
  const normalized = normalizeDigits(rawInput);
  if (!normalized) return null;
  const num = Number(normalized);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

export function toToman(usd: number, rate: number | null): number | null {
  if (rate === null || rate <= 0) return null;
  if (usd <= 0) return 0;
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

export function getConditionLabel(condition: PartCondition): string {
  switch (condition) {
    case 'new':
      return 'نو (آکبند)';
    case 'like_new':
      return 'در حد نو';
    case 'used':
      return 'دست دوم';
    case 'broken':
      return 'خراب / اوراقی';
  }
}

function calculateMultipliers(
  condition: PartCondition,
  healthPct: number,
  newMultiplier = 1.4,
  brokenRatio = 0.12
): { buyMult: number; sellMult: number } {
  const h = Math.max(0, Math.min(100, healthPct));

  if (condition === 'new') {
    const scale = 0.92 + 0.08 * (h / 100);
    return {
      buyMult: newMultiplier * 0.95 * scale,
      sellMult: newMultiplier * scale,
    };
  }

  if (condition === 'like_new') {
    const scale = 1.05 + 0.14 * (h / 100);
    return {
      buyMult: scale,
      sellMult: scale * 1.03,
    };
  }

  if (condition === 'used') {
    const buyScale = Math.max(0.35, Math.min(1.06, 0.32 + 0.8 * (h / 100)));
    const sellScale = Math.max(0.4, Math.min(1.06, 0.36 + 0.75 * (h / 100)));
    return {
      buyMult: buyScale,
      sellMult: sellScale,
    };
  }

  const salvageFactor = brokenRatio * (0.4 + 0.6 * (Math.min(h, 60) / 60));
  return {
    buyMult: Math.max(0.02, salvageFactor),
    sellMult: Math.max(0.04, salvageFactor * 1.35),
  };
}

export function evaluateParts(
  selectedRows: SelectedPartRow[],
  settings: ValuationSettings
): ValuationSummary {
  const rows: EvaluatedPartRow[] = selectedRows.map((row) => {
    const model = HARDWARE_CATALOG.find((m) => m.id === row.modelId);
    const isCustom = row.modelId === 'custom' || !model;

    const baseBuyMin = isCustom ? (row.customBaseBuyUsd ?? 10) * 0.9 : model.baseUsedBuyUsd[0];
    const baseBuyMax = isCustom ? (row.customBaseBuyUsd ?? 10) * 1.1 : model.baseUsedBuyUsd[1];
    const baseSellMin = isCustom ? (row.customBaseBuyUsd ?? 10) * 1.15 : model.baseUsedSellUsd[0];
    const baseSellMax = isCustom ? (row.customBaseBuyUsd ?? 10) * 1.35 : model.baseUsedSellUsd[1];

    const { buyMult, sellMult } = calculateMultipliers(
      row.condition,
      row.healthPct,
      model?.newMultiplier ?? 1.38,
      model?.brokenRatio ?? 0.12
    );

    const buyUsdMin = Number((baseBuyMin * buyMult).toFixed(2));
    const buyUsdMax = Number((baseBuyMax * buyMult).toFixed(2));
    const sellUsdMin = Number((baseSellMin * sellMult).toFixed(2));
    const sellUsdMax = Number((baseSellMax * sellMult).toFixed(2));

    const buyTomanMin = toToman(buyUsdMin, settings.usdRateToman);
    const buyTomanMax = toToman(buyUsdMax, settings.usdRateToman);
    const sellTomanMin = toToman(sellUsdMin, settings.usdRateToman);
    const sellTomanMax = toToman(sellUsdMax, settings.usdRateToman);

    let riskLevel: EvaluatedPartRow['riskLevel'] = 'nominal';
    let riskNote = model?.defaultNote ?? 'قطعه سفارشی اضافه شده توسط کاربر.';

    if (row.condition === 'broken') {
      riskLevel = 'critical';
      riskNote = 'این قطعه در وضعیت خراب/معیوب انتخاب شده و فقط ارزش اوراقی یا قطعات یدکی دارد.';
    } else if (row.healthPct < 65) {
      riskLevel = 'critical';
      riskNote = `سلامت ${row.healthPct}٪ بسیار پایین است و ریسک خرابی زودهنگام یا هزینه تعمیر دارد.`;
    } else if (row.healthPct < 80 || row.modelId === 'gpu-rx580-8g' || row.modelId === 'psu-green-430') {
      riskLevel = 'warning';
    }

    return {
      ...row,
      displayName: isCustom ? row.customName?.trim() || 'قطعه سفارشی' : model.name,
      specLabel: isCustom ? `${row.categoryLabel} · تعریف‌شده توسط کاربر` : model.specLabel,
      buyUsdMin,
      buyUsdMax,
      sellUsdMin,
      sellUsdMax,
      buyTomanMin,
      buyTomanMax,
      sellTomanMin,
      sellTomanMax,
      estimatedWatts: row.condition === 'broken' ? 0 : (model?.estimatedWatts ?? 10),
      riskLevel,
      riskNote,
    };
  });

  const activeRows = rows.filter((r) => r.included);

  const rawBuyUsdMin = activeRows.reduce((s, r) => s + r.buyUsdMin, 0);
  const rawBuyUsdMax = activeRows.reduce((s, r) => s + r.buyUsdMax, 0);

  const discountFactor = 1 - settings.bundleDiscountPct / 100;
  const finalBuyUsdMin = rawBuyUsdMin * discountFactor;
  const finalBuyUsdMax = rawBuyUsdMax * discountFactor;

  const sellUsdMin = activeRows.reduce((s, r) => s + r.sellUsdMin, 0);
  const sellUsdMax = activeRows.reduce((s, r) => s + r.sellUsdMax, 0);

  const buyTomanMin = toToman(finalBuyUsdMin, settings.usdRateToman);
  const buyTomanMax = toToman(finalBuyUsdMax, settings.usdRateToman);
  const sellTomanMin = toToman(sellUsdMin, settings.usdRateToman);
  const sellTomanMax = toToman(sellUsdMax, settings.usdRateToman);

  // Compatibility checks across active rows
  const compatibilityWarnings: string[] = [];
  let hasCriticalWarning = false;

  const activeCpuRow = activeRows.find((r) => r.category === 'cpu');
  const activeMbRow = activeRows.find((r) => r.category === 'motherboard');
  const activeRamRow = activeRows.find((r) => r.category === 'ram');
  const activePsuRow = activeRows.find((r) => r.category === 'psu');
  const activeGpuRow = activeRows.find((r) => r.category === 'gpu');

  const cpuModel = HARDWARE_CATALOG.find((m) => m.id === activeCpuRow?.modelId);
  const mbModel = HARDWARE_CATALOG.find((m) => m.id === activeMbRow?.modelId);
  const ramModel = HARDWARE_CATALOG.find((m) => m.id === activeRamRow?.modelId);
  const psuModel = HARDWARE_CATALOG.find((m) => m.id === activePsuRow?.modelId);

  if (
    cpuModel?.platform &&
    mbModel?.platform &&
    cpuModel.platform !== 'any' &&
    mbModel.platform !== 'any' &&
    cpuModel.platform !== mbModel.platform
  ) {
    hasCriticalWarning = true;
    compatibilityWarnings.push(
      `عدم تطابق سوکت: پردازنده «${cpuModel.name}» با مادربرد «${mbModel.name}» هم‌سوکت نیست.`
    );
  }

  if (
    ramModel?.memoryType &&
    mbModel?.memoryType &&
    ramModel.memoryType !== 'any' &&
    mbModel.memoryType !== 'any' &&
    ramModel.memoryType !== mbModel.memoryType
  ) {
    hasCriticalWarning = true;
    compatibilityWarnings.push(
      `عدم تطابق نسل رم: «${ramModel.name}» روی مادربرد «${mbModel.name}» نصب نمی‌شود.`
    );
  }

  const estimatedPeakWatts = activeRows.reduce((s, r) => s + r.estimatedWatts, 0);
  const psuRatedWatts = psuModel?.psuRatedWatts ?? 0;

  if (activePsuRow) {
    if (activePsuRow.condition === 'broken') {
      hasCriticalWarning = true;
      compatibilityWarnings.push(
        `پاور انتخاب‌شده («${activePsuRow.displayName}») خراب است؛ سیستم بدون تعویض پاور روشن نمی‌شود.`
      );
    } else if (psuRatedWatts > 0 && estimatedPeakWatts > psuRatedWatts * 0.72) {
      hasCriticalWarning = estimatedPeakWatts > psuRatedWatts * 0.85;
      compatibilityWarnings.push(
        `حاشیه توان پاور لب‌مرز است: مصرف پیک سیستم ~${estimatedPeakWatts} وات در برابر پاور ${psuRatedWatts} وات.`
      );
    }
  }

  const brokenItems = activeRows.filter((r) => r.condition === 'broken');
  if (brokenItems.length > 0) {
    hasCriticalWarning = true;
    compatibilityWarnings.push(
      `${brokenItems.length} قطعه در وضعیت خراب/اوراقی قرار دارد (${brokenItems.map((b) => b.displayName).join('، ')})؛ هزینه تعمیر یا جایگزینی در معامله لحاظ شود.`
    );
  }

  const lowHealthItems = activeRows.filter(
    (r) => r.condition !== 'broken' && r.healthPct < 70
  );
  if (lowHealthItems.length > 0) {
    compatibilityWarnings.push(
      `سلامت پایین در ${lowHealthItems.map((l) => `${l.displayName} (${l.healthPct}٪)`).join('، ')} باعث افت قیمت و ریسک خرابی است.`
    );
  }

  if (activeGpuRow?.modelId === 'gpu-rx580-8g' && activeGpuRow.condition !== 'new') {
    compatibilityWarnings.push(
      'کارت RX 580 8GB بیشترین احتمال سابقه ماین در بازار ایران را دارد؛ تست ۱۵ دقیقه‌ای FurMark و بررسی بایوس اصلی الزامی است.'
    );
  }

  const averageHealthPct =
    activeRows.length > 0
      ? Math.round(activeRows.reduce((s, r) => s + r.healthPct, 0) / activeRows.length)
      : 0;

  const insights = buildInsights(
    activeRows,
    settings,
    buyTomanMin,
    buyTomanMax,
    sellTomanMin,
    sellTomanMax,
    finalBuyUsdMin,
    finalBuyUsdMax,
    sellUsdMin,
    sellUsdMax,
    estimatedPeakWatts,
    psuRatedWatts,
    compatibilityWarnings,
    hasCriticalWarning,
    averageHealthPct
  );

  return {
    rows,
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
    compatibilityWarnings,
    hasCriticalWarning,
    averageHealthPct,
    insights,
  };
}

function buildInsights(
  activeRows: EvaluatedPartRow[],
  settings: ValuationSettings,
  buyTomanMin: number | null,
  buyTomanMax: number | null,
  sellTomanMin: number | null,
  sellTomanMax: number | null,
  buyUsdMin: number,
  buyUsdMax: number,
  sellUsdMin: number,
  sellUsdMax: number,
  peakWatts: number,
  psuWatts: number,
  warnings: string[],
  hasCritical: boolean,
  avgHealth: number
): ExpertInsight[] {
  const brokenCount = activeRows.filter((r) => r.condition === 'broken').length;
  const newCount = activeRows.filter((r) => r.condition === 'new' || r.condition === 'like_new').length;
  const topPart = [...activeRows].sort((a, b) => b.sellUsdMax - a.sellUsdMax)[0];
  const rate = settings.usdRateToman;

  const buyText =
    buyTomanMin !== null && buyTomanMax !== null
      ? `${formatToman(buyTomanMin)} تا ${formatToman(buyTomanMax)} تومان`
      : 'در انتظار وارد کردن نرخ دلار';

  const sellText =
    sellTomanMin !== null && sellTomanMax !== null
      ? `${formatToman(sellTomanMin)} تا ${formatToman(sellTomanMax)} تومان`
      : 'در انتظار وارد کردن نرخ دلار';

  return [
    {
      id: 'engineer',
      roleTitle: 'مهندس کامپیوتر',
      groupLabel: 'سازگاری فنی و توان سیستم',
      summary:
        warnings.length === 0
          ? `ترکیب ${activeRows.length} قطعه انتخاب‌شده از نظر سوکت، نسل رم و توان تغذیه (~${peakWatts} وات در برابر پاور ${psuWatts || 'نامشخص'} وات) هماهنگ و استاندارد است.`
          : `در بررسی مهندسی ${activeRows.length} قطعه فعال، ${warnings.length} مورد ناسازگاری یا هشدار فنی شناسایی شد که روی پایداری سیستم اثر مستقیم دارد.`,
      keyPoints:
        warnings.length > 0
          ? warnings.slice(0, 3)
          : [
              `مصرف پیک تخمینی سیستم حدود ${peakWatts} وات است و حاشیه اطمینان تغذیه مناسب ارزیابی می‌شود.`,
              'سوکت پردازنده، چیپست مادربرد و نوع حافظه رم با هم تطابق کامل دارند.',
              'برای بیشینه سرعت سیستم‌عامل و نرم‌افزارها، نصب ویندوز روی درایو SSD ضروری است.',
            ],
      verdictBadgeText: hasCritical ? 'نیازمند اصلاح فنی' : warnings.length > 0 ? 'دارای هشدار مهندسی' : 'سازگاری کامل',
      verdictTone: hasCritical ? 'critical' : warnings.length > 0 ? 'warning' : 'nominal',
    },
    {
      id: 'hardware',
      roleTitle: 'متخصص سخت‌افزارشناسی',
      groupLabel: 'سلامت قطعات و استهلاک',
      summary: `میانگین سلامت ثبت‌شده برای مجموعه انتخابی ${avgHealth}٪ است (${brokenCount} قطعه خراب و ${newCount} قطعه نو یا در حد نو).`,
      keyPoints: [
        brokenCount > 0
          ? `وجود ${brokenCount} قطعه خراب ریسک عیب پنهان در سایر بخش‌ها را بالا می‌برد؛ تست با قطعه سالم جایگزین الزامی است.`
          : 'هیچ قطعه خرابی در سبد انتخابی نیست، با این حال تست فشار دما و سلامت دیسک‌ها قبل از تسویه حساب واجب است.',
        'کاهش سلامت زیر ۸۰٪ در دیسک‌های ذخیره‌سازی (HDD/SSD) یا کارت گرافیک مستقیماً افت قیمت شدید ایجاد می‌کند.',
        'برای قطعات کارکرده بالای ۳ سال، تعویض خمیر سیلیکون پردازنده و گرافیک در هزینه نگهداری لحاظ شود.',
      ],
      verdictBadgeText: brokenCount > 0 ? `${brokenCount} قطعه معیوب` : `میانگین سلامت ${avgHealth}٪`,
      verdictTone: brokenCount > 0 || avgHealth < 70 ? 'critical' : avgHealth < 85 ? 'warning' : 'nominal',
    },
    {
      id: 'importer',
      roleTitle: 'دلال و واردکننده قطعات',
      groupLabel: 'وزن قیمتی و عرضه بازار',
      summary: topPart
        ? `بیشترین وزن قیمتی این سبد مربوط به «${topPart.displayName}» است و نوسان عرضه این قطعه در بازار استوک جهت قیمت کل معامله را تعیین می‌کند.`
        : 'قطعه‌ای برای تحلیل بازار انتخاب نشده است.',
      keyPoints: [
        'قطعات نو و در حد نو با جعبه و گارانتی شرکتی معتبر در ایران سریع‌تر با نرخ وارداتی جایگزین می‌شوند.',
        'قطعات خراب و اوراقی صرفاً برای تعمیرکاران برد و تأمین قطعات یدکی (هیت‌سینک، فن، چیپ حافظه) ارزش معامله دارند.',
        'در معاملات چندقطعه‌ای، فروش تکی قطعات پرفروش مثل کارت گرافیک و مانیتور حاشیه سود بالاتری از فروش یکجا دارد.',
      ],
      verdictBadgeText: topPart ? `محور ارزش: ${topPart.categoryLabel}` : 'بدون قطعه',
      verdictTone: 'nominal',
    },
    {
      id: 'fx',
      roleTitle: 'صراف و تحلیل‌گر نرخ ارز',
      groupLabel: 'تسعیر دلار و ریال',
      summary: rate
        ? `تمامی مبالغ این سبد با نرخ دلار آزاد ${formatToman(rate)} تومان (${formatToman(rate * 10)} ریال) و ضریب وضعیت هر قطعه محاسبه شده است.`
        : 'نرخ دلار هنوز توسط کاربر وارد نشده است؛ در حال حاضر ارزش دلاری دقیق قطعات نمایش داده می‌شود و به محض وارد کردن نرخ دلار، معادل تومانی و ریالی محاسبه خواهد شد.',
      keyPoints: [
        rate
          ? `فرمول تبدیل: ارزش دلاری تعدیل‌شده × ${formatToman(rate)} تومان.`
          : 'فرمول تبدیل: ارزش دلاری تعدیل‌شده × نرخ دلاری که در کادر بالا تایپ می‌کنید.',
        `جمع خرید دلاری: ${formatUsd(buyUsdMin)} تا ${formatUsd(buyUsdMax)} (${buyText}).`,
        `جمع فروش مصرف‌کننده: ${formatUsd(sellUsdMin)} تا ${formatUsd(sellUsdMax)} (${sellText}).`,
      ],
      verdictBadgeText: rate ? `دلار ${formatToman(rate)} ت` : 'نرخ دلار وارد نشده',
      verdictTone: rate ? 'nominal' : 'warning',
    },
    {
      id: 'buyer',
      roleTitle: 'خریدار حرفه‌ای',
      groupLabel: 'چانه‌زنی و مدیریت ریسک',
      summary: `با اعمال ${settings.bundleDiscountPct}٪ تخفیف معامله یکجا، بازه منطقی خرید ${buyText} (${formatUsd(buyUsdMin)} تا ${formatUsd(buyUsdMax)}) است.`,
      keyPoints: [
        `کف و سقف خرید پیشنهادی: ${buyText}.`,
        brokenCount > 0
          ? 'برای قطعات خراب فقط ارزش اسقاط/اوراقی پرداخت کنید و ریسک غیرقابل‌تعمیر بودن کامل آن‌ها را در نظر بگیرید.'
          : 'از هر قطعه با سلامت زیر ۸۵٪ یا بدون جعبه و گارانتی، برای نزدیک شدن به کف بازه خرید چانه‌زنی کنید.',
        'هزینه‌های جانبی پس از خرید (سرویس پاور، تعویض خمیر یا ارتقای رم/SSD) را پیش از پیشنهاد قیمت نهایی کسر کنید.',
      ],
      verdictBadgeText: 'مبنای چانه‌زنی خرید',
      verdictTone: 'nominal',
    },
    {
      id: 'seller',
      roleTitle: 'فروشنده لوازم کامپیوتری',
      groupLabel: 'فروش مصرف‌کننده نهایی',
      summary: `بازه فروش منصفانه به مصرف‌کننده در دیوار یا فروشگاه برای این ترکیب ${sellText} (${formatUsd(sellUsdMin)} تا ${formatUsd(sellUsdMax)}) برآورد می‌شود.`,
      keyPoints: [
        'قطعات «نو» و «در حد نو» با درصد سلامت بالای ۹۰٪ سریع‌ترین نقدشوندگی را بین خریداران خانگی دارند.',
        'برای رسیدن به سقف قیمت فروش، ارائه مهلت تست ۲۴ تا ۴۸ ساعته و تصویر تست سلامت نرم‌افزاری بسیار مؤثر است.',
        brokenCount > 0
          ? 'توصیه فروشنده: قطعات خراب را از روی کیس باز کرده و جداگانه به‌عنوان اوراقی بفروشید تا قیمت کل سیستم افت نکند.'
          : 'به‌عنوان یک پکیج کامل آماده به کار، آگهی کردن سیستم با قیمت میانی بازه فروش بیشترین تماس واقعی را ایجاد می‌کند.',
      ],
      verdictBadgeText: brokenCount > 0 ? 'فروش جداگانه بخش معیوب' : 'آماده قیمت‌گذاری فروش',
      verdictTone: brokenCount > 0 ? 'warning' : 'nominal',
    },
    {
      id: 'lead',
      roleTitle: 'کارشناس ارشد قیمت‌گذاری',
      groupLabel: 'حکم نهایی تیم ۶ نفره',
      summary: rate
        ? `نتیجه ارزیابی ${activeRows.length} قطعه فعال با میانگین سلامت ${avgHealth}٪ و نرخ دلار ${formatToman(rate)} تومان نهایی شد.`
        : `نتیجه ارزیابی دلاری ${activeRows.length} قطعه فعال با میانگین سلامت ${avgHealth}٪ آماده است؛ برای دریافت جمع تومانی نرخ دلار روز را تایپ کنید.`,
      keyPoints: [
        `بازه خرید نقدی / همکار: ${buyText} (${formatUsd(buyUsdMin)} تا ${formatUsd(buyUsdMax)}).`,
        `بازه فروش مصرف‌کننده نهایی: ${sellText} (${formatUsd(sellUsdMin)} تا ${formatUsd(sellUsdMax)}).`,
        hasCritical
          ? 'تأکید کارشناس ارشد: قبل از انجام معامله، هشدارهای قرمز فنی (قطعات خراب، پاور یا عدم تطابق سوکت) حتماً برطرف یا در قیمت تعدیل شود.'
          : 'شرایط فنی سبد قابل قبول است و قیمت‌ها با تست حضوری سلامت کاملاً قابلیت معامله دارند.',
      ],
      verdictBadgeText: 'گزارش نهایی آماده است',
      verdictTone: hasCritical ? 'warning' : 'nominal',
    },
  ];
}

export const PRE_DEAL_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk-gpu',
    component: 'کارت گرافیک',
    checkTitle: 'تست فشار ۱۵ دقیقه‌ای + بررسی بایوس و دمای هسته',
    toolOrMethod: 'FurMark + GPU-Z',
    passCriteria: 'دمای هسته زیر ۷۸ درجه، بدون آرتیفکت، بایوس اصلی کارخانه.',
    severity: 'essential',
  },
  {
    id: 'chk-psu',
    component: 'منبع تغذیه (پاور)',
    checkTitle: 'بررسی پلمپ بدنه، کابل‌ها و ثبات ولتاژ ۱۲ ولت زیر بار',
    toolOrMethod: 'HWInfo64 (ریل +12V) یا تستر پاور',
    passCriteria: 'ولتاژ ریل ۱۲ ولت بین ۱۱.۴ تا ۱۲.۶ ولت بدون ریستارت زیر بار کامل.',
    severity: 'essential',
  },
  {
    id: 'chk-storage',
    component: 'هارد دیسک و SSD',
    checkTitle: 'بررسی درصد سلامت واقعی و تعداد ساعات کارکرد',
    toolOrMethod: 'Hard Disk Sentinel + CrystalDiskInfo',
    passCriteria: 'سلامت هارد ۱۰۰٪ بدون Bad Sector؛ سلامت SSD متناسب با درصد اعلام‌شده.',
    severity: 'essential',
  },
  {
    id: 'chk-monitor',
    component: 'مانیتور',
    checkTitle: 'تست پیکسل سوخته، لکه نوری و پورت‌های تصویر',
    toolOrMethod: 'Eizo Monitor Test',
    passCriteria: 'بدون خط عمودی، هاله شدید یا پرش تصویر.',
    severity: 'recommended',
  },
  {
    id: 'chk-mb-ram',
    component: 'مادربرد، پردازنده و رم',
    checkTitle: 'شناسایی کامل ظرفیت رم، پین‌های سوکت و تمام پورت‌ها',
    toolOrMethod: 'CPU-Z + تست پورت‌های USB / LAN / صدا',
    passCriteria: 'شناسایی ظرفیت کامل رم بدون خطای بوت یا پورت خراب.',
    severity: 'recommended',
  },
];
