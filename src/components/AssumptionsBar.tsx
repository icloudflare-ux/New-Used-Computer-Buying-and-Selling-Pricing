import { RotateCcw } from 'lucide-react';
import { formatToman } from '../data/valuationEngine';
import { PartCondition, ValuationSettings } from '../types/hardware';

interface AssumptionsBarProps {
  settings: ValuationSettings;
  onChangeSettings: (next: ValuationSettings) => void;
  onApplyBulkCondition: (condition: PartCondition) => void;
  onResetAll: () => void;
}

const RATE_PRESETS = [270000, 292000, 310000, 330000];

export function AssumptionsBar({
  settings,
  onChangeSettings,
  onApplyBulkCondition,
  onResetAll,
}: AssumptionsBarProps) {
  return (
    <section
      id="assumptions"
      aria-labelledby="assumptions-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 id="assumptions-heading" className="text-lg font-bold text-slate-900">
            تنظیمات نرخ ارز و اعمال سریع وضعیت
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            نرخ دلار مبنا را وارد کنید یا وضعیت تمام قطعات را یکجا تغییر دهید؛ همچنین می‌توانید هر قطعه را جداگانه در جدول پایین تنظیم کنید.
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
        {/* USD Exchange Rate */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="usd-rate-input" className="text-sm font-semibold text-slate-800">
              نرخ دلار آزاد مبنا (تومان)
            </label>
            <span className="font-mono-num text-xs font-semibold text-teal-700">
              {formatToman(settings.usdRateToman)} تومان
            </span>
          </div>

          <input
            id="usd-rate-input"
            type="number"
            min={50000}
            max={900000}
            step={1000}
            value={settings.usdRateToman}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (!Number.isNaN(val) && val >= 50000) {
                onChangeSettings({ ...settings, usdRateToman: val });
              }
            }}
            className="w-full px-3.5 py-2 text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          />

          <div className="flex items-center gap-1.5 flex-wrap">
            {RATE_PRESETS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onChangeSettings({ ...settings, usdRateToman: rate })}
                className={`px-2.5 py-1 text-xs font-mono-num rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.usdRateToman === rate
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {formatToman(rate)}
              </button>
            ))}
          </div>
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
            برای معاملات خرید کل سیستم به‌صورت یکجا، معمولاً ۵ تا ۱۰ درصد کسر ریسک لحاظ می‌شود.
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
            با کلیک روی هر گزینه، وضعیت و سلامت تمام قطعات جدول زیر یکجا تغییر می‌کند.
          </p>
        </div>
      </div>
    </section>
  );
}
