import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu, DollarSign, ShieldAlert, TrendingUp } from 'lucide-react';
import { AssumptionsBar } from './components/AssumptionsBar';
import { TeamInsights } from './components/TeamInsights';
import { TestChecklist } from './components/TestChecklist';
import { TopBar } from './components/TopBar';
import { ValuationTable } from './components/ValuationTable';
import { CONDITION_OPTIONS, INITIAL_SELECTED_PARTS } from './data/hardwareCatalog';
import {
  DEFAULT_SETTINGS,
  evaluateParts,
  formatToman,
  formatUsd,
  getConditionLabel,
} from './data/valuationEngine';
import {
  ExpertRoleId,
  PartCondition,
  SelectedPartRow,
  ValuationSettings,
} from './types/hardware';

export default function App() {
  const [selectedParts, setSelectedParts] = useState<SelectedPartRow[]>(INITIAL_SELECTED_PARTS);
  const [settings, setSettings] = useState<ValuationSettings>(DEFAULT_SETTINGS);
  const [activeRole, setActiveRole] = useState<ExpertRoleId>('all');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(
    () => evaluateParts(selectedParts, settings),
    [selectedParts, settings]
  );

  const handleUpdateRow = (rowId: string, patch: Partial<SelectedPartRow>) => {
    setSelectedParts((prev) =>
      prev.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveRow = (rowId: string) => {
    setSelectedParts((prev) => prev.filter((row) => row.rowId !== rowId));
  };

  const handleAddCustomPart = (part: Omit<SelectedPartRow, 'rowId'>) => {
    const rowId = `custom-${Date.now()}`;
    setSelectedParts((prev) => [...prev, { ...part, rowId }]);
  };

  const handleApplyBulkCondition = (condition: PartCondition) => {
    const preset = CONDITION_OPTIONS.find((c) => c.id === condition);
    const defaultHealth = preset ? preset.defaultHealth : 85;
    setSelectedParts((prev) =>
      prev.map((row) => ({ ...row, condition, healthPct: defaultHealth }))
    );
  };

  const handleResetAll = () => {
    setSelectedParts(INITIAL_SELECTED_PARTS);
    setSettings(DEFAULT_SETTINGS);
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
    const activeRows = summary.rows
      .filter((r) => r.included)
      .map((row) => {
        return `- ${row.displayName} (${getConditionLabel(row.condition)} · سلامت ${row.healthPct}٪): خرید ${formatToman(row.buyTomanMin)} تا ${formatToman(row.buyTomanMax)} | فروش ${formatToman(row.sellTomanMin)} تا ${formatToman(row.sellTomanMax)} تومان`;
      })
      .join('\n');

    const warningsText =
      summary.compatibilityWarnings.length > 0
        ? `\nهشدارهای فنی:\n${summary.compatibilityWarnings.map((w) => `! ${w}`).join('\n')}`
        : '';

    const reportText = [
      `گزارش ارزیابی و قیمت‌گذاری سیستم (نرخ مبنای دلار: ${formatToman(settings.usdRateToman)} تومان)`,
      `بازه خرید پیشنهادی: ${formatToman(summary.buyTomanMin)} تا ${formatToman(summary.buyTomanMax)} تومان (${formatUsd(summary.finalBuyUsdMin)} تا ${formatUsd(summary.finalBuyUsdMax)})`,
      `بازه فروش مصرف‌کننده: ${formatToman(summary.sellTomanMin)} تا ${formatToman(summary.sellTomanMax)} تومان (${formatUsd(summary.sellUsdMin)} تا ${formatUsd(summary.sellUsdMax)})`,
      '',
      'تفکیک قطعات:',
      activeRows,
      warningsText,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const activeCount = summary.rows.filter((r) => r.included).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar copied={copied} onCopyReport={handleCopyReport} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Overview */}
        <section id="overview" className="space-y-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>سامانه ارزیابی سخت‌افزار ایران</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{activeCount} قطعه فعال</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">میانگین سلامت {summary.averageHealthPct}٪</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                دلار مبنا: {formatToman(settings.usdRateToman)} تومان
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight text-balance">
              محاسبه‌گر قیمت خرید و فروش سخت‌افزار بر اساس مدل، وضعیت و درصد سلامت
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              قطعات مورد نظر خود را انتخاب کنید، وضعیت هر قطعه را بین نو، در حد نو، دست دوم یا خراب مشخص نمایید و با تنظیم درصد سلامت، قیمت واقعی خرید و فروش به تومان و دلار را ببینید.
            </p>
          </div>

          {summary.compatibilityWarnings.length > 0 ? (
            <div
              role="alert"
              className={`rounded-xl p-4 flex items-start gap-3 border ${
                summary.hasCriticalWarning
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <AlertTriangle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  summary.hasCriticalWarning ? 'text-rose-700' : 'text-amber-700'
                }`}
              />
              <div className="text-sm leading-relaxed space-y-1">
                <div className="font-bold">
                  {summary.hasCriticalWarning
                    ? 'هشدار مهم فنی و سازگاری در ترکیب انتخابی:'
                    : 'نکات فنی قابل توجه برای قطعات انتخابی:'}
                </div>
                <ul className="space-y-1 text-xs sm:text-sm">
                  {summary.compatibilityWarnings.map((warning, idx) => (
                    <li key={idx}>• {warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center gap-3 text-teal-950 text-sm">
              <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
              <span>
                ترکیب قطعات انتخابی از نظر سوکت، نسل رم و توان تغذیه سازگار و بدون هشدار فنی است.
              </span>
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
                <span>توان مصرفی در برابر پاور</span>
                <ShieldAlert
                  className={`w-4 h-4 ${
                    summary.hasCriticalWarning
                      ? 'text-rose-600'
                      : summary.compatibilityWarnings.length > 0
                        ? 'text-amber-600'
                        : 'text-teal-600'
                  }`}
                />
              </div>
              <div className="text-lg sm:text-xl font-bold font-mono-num text-slate-900">
                ~{summary.estimatedPeakWatts}
                {summary.psuRatedWatts > 0 ? ` / ${summary.psuRatedWatts}` : ''} وات
              </div>
              <div className="text-xs text-slate-500">
                {summary.psuRatedWatts === 0
                  ? 'پاور در لیست فعال انتخاب نشده است'
                  : summary.estimatedPeakWatts > summary.psuRatedWatts * 0.72
                    ? 'حاشیه توان پاور کم است؛ ارتقا توصیه می‌شود'
                    : 'توان پاور برای قطعات فعال کافی است'}
              </div>
            </div>
          </div>
        </section>

        <AssumptionsBar
          settings={settings}
          onChangeSettings={setSettings}
          onApplyBulkCondition={handleApplyBulkCondition}
          onResetAll={handleResetAll}
        />

        <ValuationTable
          summary={summary}
          usdRateToman={settings.usdRateToman}
          bundleDiscountPct={settings.bundleDiscountPct}
          onUpdateRow={handleUpdateRow}
          onRemoveRow={handleRemoveRow}
          onAddCustomPart={handleAddCustomPart}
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
            محاسبه قیمت بر اساس مدل قطعه، وضعیت (نو تا خراب)، درصد سلامت و نرخ دلار آزاد انجام می‌شود.
          </span>
          <span>
            قیمت نهایی منوط به تست حضوری سلامت، دمای پردازنده/گرافیک و سلامت دیسک‌هاست.
          </span>
        </div>
      </footer>
    </div>
  );
}
