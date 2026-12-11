import { RotateCcw } from 'lucide-react';
import { formatRial, formatToman, normalizeDigits, parseUsdRate } from '../data/valuationEngine';
import { PartCondition, ValuationSettings } from '../types/hardware';

interface AssumptionsBarProps {
  settings: ValuationSettings;
  onChangeSettings: (next: ValuationSettings) => void;
  onApplyBulkCondition: (condition: PartCondition) => void;
  onResetAll: () => void;
}

export function AssumptionsBar({
  settings,
  onChangeSettings,
  onApplyBulkCondition,
  onResetAll,
}: AssumptionsBarProps) {
  const handleRateChange = (raw: string) => {
    const cleaned = normalizeDigits(raw);
    const parsed = parseUsdRate(cleaned);
    onChangeSettings({
      ...settings,
      usdRateInput: cleaned,
      usdRateToman: parsed,
    });
  };

  return (
    <section
      id="assumptions"
      aria-labelledby="assumptions-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 id="assumptions-heading" className="text-lg font-bold text-slate-900">
            نرخ آزاد دلار و تنظیمات سریع
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            نرخ روز دلار را به تومان تایپ کنید تا تمام مبالغ تومانی و ریالی بلافاصله محاسبه شوند.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازگردانی پیش‌فرض</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
        {/* Empty-by-default USD Exchange Rate Input */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="usd-rate-input" className="text-sm font-semibold text-slate-800">
              نرخ آزاد دلار (تومان)
            </label>
            {settings.usdRateToman ? (
              <span className="font-mono-num text-xs font-semibold text-teal-700">
                {formatToman(settings.usdRateToman)} تومان
              </span>
            ) : (
              <span className="text-xs font-semibold text-amber-700">خالی · منتظر ورود نرخ</span>
            )}
          </div>

          <input
            id="usd-rate-input"
            type="text"
            inputMode="numeric"
            dir="ltr"
            placeholder="مثلاً 292000"
            value={settings.usdRateInput}
            onChange={(e) => handleRateChange(e.target.value)}
            className={`w-full px-3.5 py-2.5 text-sm font-mono-num text-slate-900 rounded-lg border focus:outline-none focus:ring-2 ${
              settings.usdRateToman
                ? 'bg-slate-50 border-slate-300 focus:ring-teal-600 focus:border-teal-600'
                : 'bg-amber-50/50 border-amber-300 focus:ring-amber-500 focus:border-amber-500'
            }`}
          />

          <p className="text-xs text-slate-500">
            {settings.usdRateToman ? (
              <span className="font-mono-num">
                معادل {formatRial(settings.usdRateToman)} ریال برای هر ۱ دلار آمریکا
              </span>
            ) : (
              'عدد نرخ دلار امروز را به تومان (با کیبورد فارسی یا انگلیسی) تایپ کنید.'
            )}
          </p>
        </div>

        {/* Bundle Discount */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">تخفیف خرید یکجا (در ستون خرید)</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {[0, 5, 10].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => onChangeSettings({ ...settings, bundleDiscountPct: pct })}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.bundleDiscountPct === pct
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pct === 0 ? 'بدون کسر' : `${pct}٪ کسر`}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            برای خرید کل قطعات یکجا معمولاً ۵ تا ۱۰ درصد تخفیف ریسک لحاظ می‌شود.
          </p>
        </div>

        {/* Quick Bulk Condition */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">تنظیم یکجای وضعیت همه قطعات</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'new', label: 'همه نو' },
                { id: 'like_new', label: 'در حد نو' },
                { id: 'used', label: 'دست دوم' },
                { id: 'broken', label: 'همه خراب' },
              ] as { id: PartCondition; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onApplyBulkCondition(opt.id)}
                className="px-2 py-2 text-xs font-medium rounded-md text-slate-700 hover:bg-white hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            وضعیت و سلامت تمام ردیف‌های جدول پایین را با یک کلیک تغییر می‌دهد.
          </p>
        </div>
      </div>
    </section>
  );
}
