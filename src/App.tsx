import { useMemo, useState } from 'react';
import { AlertTriangle, Cpu, DollarSign, ShieldAlert, TrendingUp } from 'lucide-react';
import { AssumptionsBar } from './components/AssumptionsBar';
import { TeamInsights } from './components/TeamInsights';
import { TestChecklist } from './components/TestChecklist';
import { TopBar } from './components/TopBar';
import { ValuationTable } from './components/ValuationTable';
import {
  DEFAULT_ASSUMPTIONS,
  evaluateSystem,
  formatToman,
  formatUsd,
  toToman,
} from './data/valuationEngine';
import { ExpertRoleId, ValuationAssumptions } from './types/hardware';

export default function App() {
  const [assumptions, setAssumptions] = useState<ValuationAssumptions>(DEFAULT_ASSUMPTIONS);
  const [activeRole, setActiveRole] = useState<ExpertRoleId>('all');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => evaluateSystem(assumptions), [assumptions]);

  const handleToggleItem = (id: string) => {
    setAssumptions((prev) => {
      const exists = prev.excludedIds.includes(id);
      return {
        ...prev,
        excludedIds: exists
          ? prev.excludedIds.filter((x) => x !== id)
          : [...prev.excludedIds, id],
      };
    });
  };

  const handleToggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const avgBuyToman = Math.round((summary.buyTomanMin + summary.buyTomanMax) / 2);
  const avgSellToman = Math.round((summary.sellTomanMin + summary.sellTomanMax) / 2);
  const spreadToman = Math.max(0, avgSellToman - avgBuyToman);
  const spreadPct = avgBuyToman > 0 ? Math.round((spreadToman / avgBuyToman) * 100) : 0;

  const handleCopyReport = async () => {
    const activeRows = summary.items
      .filter((i) => i.included)
      .map((item) => {
        const bMin = formatToman(toToman(item.buyUsdMin, assumptions.usdRateToman));
        const bMax = formatToman(toToman(item.buyUsdMax, assumptions.usdRateToman));
        const sMin = formatToman(toToman(item.sellUsdMin, assumptions.usdRateToman));
        const sMax = formatToman(toToman(item.sellUsdMax, assumptions.usdRateToman));
        return `- ${item.name}: خرید ${bMin} تا ${bMax} | فروش ${sMin} تا ${sMax} تومان`;
      })
      .join('\n');

    const reportText = [
      `گزارش ارزیابی و قیمت‌گذاری سیستم دست‌دوم (نرخ مبنای دلار: ${formatToman(assumptions.usdRateToman)} تومان)`,
      `بازه خرید پیشنهادی: ${formatToman(summary.buyTomanMin)} تا ${formatToman(summary.buyTomanMax)} تومان (${formatUsd(summary.finalBuyUsdMin)} تا ${formatUsd(summary.finalBuyUsdMax)})`,
      `بازه فروش مصرف‌کننده: ${formatToman(summary.sellTomanMin)} تا ${formatToman(summary.sellTomanMax)} تومان (${formatUsd(summary.sellUsdMin)} تا ${formatUsd(summary.sellUsdMax)})`,
      '',
      'تفکیک قطعات:',
      activeRows,
      '',
      `هشدار فنی: ${summary.psuHeadroomNote}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar copied={copied} onCopyReport={handleCopyReport} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Overview */}
        <section id="overview" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>گزارش کارشناسی بازار ایران</span>
                <span aria-hidden="true">·</span>
                <span>پلتفرم Intel نسل ۴ (LGA 1150) + RX 580 8GB</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  مبنای دلار: {formatToman(assumptions.usdRateToman)} تومان
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight text-balance">
                ارزیابی فنی و قیمت‌گذاری خرید و فروش سیستم Core i5-4690S و RX 580 8GB
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                تحلیل کامل مهندسی، سلامت سخت‌افزار، عرضه استوک، نرخ ارز و استراتژی چانه‌زنی برای مجموعه شامل پردازنده نسل ۴، ۱۲ گیگابایت رم، مادربرد ایسوس، هارد ۱ ترابایت بلو، SSD ۱۲۸، پاور گرین ۴۳۰، مانیتور ۲۴ اینچ ایسر و کیبورد تسکو.
              </p>
            </div>
          </div>

          {summary.psuWarningActive && (
            <div
              role="alert"
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-amber-950"
            >
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <span className="font-bold">هشدار فنی مهم در ترکیب قطعات: </span>
                <span>{summary.psuHeadroomNote} </span>
                <span className="text-amber-800">
                  کارت RX 580 8GB به پاور ۵۰۰ تا ۵۵۰ وات واقعی با کانکتور ۸ پین سالم نیاز دارد؛ در محاسبه قیمت خرید، ریسک تعویض پاور لحاظ شده است.
                </span>
              </div>
            </div>
          )}

          {/* 4-Column Executive KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>بازه خرید منطقی (خریدار حرفه‌ای)</span>
                <DollarSign className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-lg sm:text-xl font-bold font-mono-num text-slate-900">
                {formatToman(summary.buyTomanMin)} – {formatToman(summary.buyTomanMax)}
                <span className="text-xs font-normal text-slate-500 mr-1">تومان</span>
              </div>
              <div className="text-xs font-mono-num text-slate-500">
                معادل {formatUsd(summary.finalBuyUsdMin)} تا {formatUsd(summary.finalBuyUsdMax)} دلار
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>بازه فروش منصفانه (مصرف‌کننده)</span>
                <TrendingUp className="w-4 h-4 text-teal-600" />
              </div>
              <div className="text-lg sm:text-xl font-bold font-mono-num text-teal-800">
                {formatToman(summary.sellTomanMin)} – {formatToman(summary.sellTomanMax)}
                <span className="text-xs font-normal text-slate-500 mr-1">تومان</span>
              </div>
              <div className="text-xs font-mono-num text-slate-500">
                معادل {formatUsd(summary.sellUsdMin)} تا {formatUsd(summary.sellUsdMax)} دلار
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>فاصله میانه خرید تا فروش</span>
                <Cpu className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-lg sm:text-xl font-bold font-mono-num text-slate-900">
                {formatToman(spreadToman)}
                <span className="text-xs font-normal text-slate-500 mr-1">تومان</span>
              </div>
              <div className="text-xs font-mono-num text-slate-500">
                حدود {spreadPct}٪ حاشیه معامله و پوشش ریسک
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>مصرف پیک در برابر پاور ۴۳۰ وات</span>
                <ShieldAlert
                  className={`w-4 h-4 ${
                    summary.psuWarningActive ? 'text-amber-600' : 'text-teal-600'
                  }`}
                />
              </div>
              <div
                className={`text-lg sm:text-xl font-bold font-mono-num ${
                  summary.psuWarningActive ? 'text-amber-700' : 'text-slate-900'
                }`}
              >
                ~{summary.estimatedPeakWatts} / {summary.psuRatedWatts} وات
              </div>
              <div className="text-xs text-slate-500">
                {summary.psuWarningActive
                  ? 'حاشیه امن ضعیف؛ ارتقا به ۵۳۰ وات توصیه می‌شود'
                  : 'وضعیت توان در محدوده عادی قطعات فعال'}
              </div>
            </div>
          </div>
        </section>

        <AssumptionsBar
          assumptions={assumptions}
          onChange={setAssumptions}
          onReset={() => setAssumptions(DEFAULT_ASSUMPTIONS)}
        />

        <ValuationTable
          summary={summary}
          usdRateToman={assumptions.usdRateToman}
          bundleDiscountPct={assumptions.bundleDiscountPct}
          onToggleItem={handleToggleItem}
        />

        <TeamInsights
          insights={summary.insights}
          activeRole={activeRole}
          onSelectRole={setActiveRole}
        />

        <TestChecklist checkedIds={checkedIds} onToggleCheck={handleToggleCheck} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            مبنای محاسبه تومانی: ارزش دلاری قطعه دست‌دوم در بازار ایران × نرخ دلار آزاد قابل تنظیم
          </span>
          <span>
            قیمت نهایی منوط به سلامت فیزیکی، دمای تست FurMark گرافیک و سلامت ۱۰۰٪ دیسک‌هاست.
          </span>
        </div>
      </footer>
    </div>
  );
}
