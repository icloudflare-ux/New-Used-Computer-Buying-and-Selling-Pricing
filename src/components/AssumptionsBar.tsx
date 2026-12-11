import { RotateCcw } from 'lucide-react';
import { formatToman } from '../data/valuationEngine';
import {
  GpuStatus,
  MonitorPanel,
  MotherboardTier,
  RamOption,
  ValuationAssumptions,
} from '../types/hardware';

interface AssumptionsBarProps {
  assumptions: ValuationAssumptions;
  onChange: (next: ValuationAssumptions) => void;
  onReset: () => void;
}

const RATE_PRESETS = [270000, 292000, 310000, 330000];

export function AssumptionsBar({ assumptions, onChange, onReset }: AssumptionsBarProps) {
  const update = <K extends keyof ValuationAssumptions>(key: K, value: ValuationAssumptions[K]) => {
    onChange({ ...assumptions, [key]: value });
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
            تنظیمات نرخ ارز و فرضیات فنی قطعات
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            با تغییر نرخ دلار یا وضعیت قطعاتی که مدل دقیقشان در لیست ذکر نشده، قیمت خرید و فروش بلافاصله به‌روز می‌شود.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازگردانی پیش‌فرض</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-5">
        {/* USD Exchange Rate */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="usd-rate-input" className="text-sm font-semibold text-slate-800">
              نرخ دلار آزاد مبنا (تومان)
            </label>
            <span className="font-mono-num text-xs font-semibold text-teal-700">
              {formatToman(assumptions.usdRateToman)} تومان
            </span>
          </div>

          <input
            id="usd-rate-input"
            type="number"
            min={100000}
            max={600000}
            step={1000}
            value={assumptions.usdRateToman}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (!Number.isNaN(val) && val >= 50000) {
                update('usdRateToman', val);
              }
            }}
            className="w-full px-3.5 py-2 text-sm font-mono-num text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          />

          <div className="flex items-center gap-1.5 flex-wrap">
            {RATE_PRESETS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => update('usdRateToman', rate)}
                className={`px-2.5 py-1 text-xs font-mono-num rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  assumptions.usdRateToman === rate
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {formatToman(rate)}
              </button>
            ))}
          </div>
        </div>

        {/* GPU Condition */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">وضعیت کارت گرافیک RX 580 8GB</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'clean', label: 'خانگی پلمپ' },
                { id: 'unknown', label: 'نامشخص' },
                { id: 'mined', label: 'سابقه ماین' },
              ] as { id: GpuStatus; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update('gpuStatus', opt.id)}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  assumptions.gpuStatus === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            حساس‌ترین قطعه در قیمت کل؛ کارت ماین‌شده افت جدی دارد.
          </p>
        </div>

        {/* RAM Capacity */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">ظرفیت رم DDR3</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {([8, 12, 16] as RamOption[]).map((gb) => (
              <button
                key={gb}
                type="button"
                onClick={() => update('ramGb', gb)}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  assumptions.ramGb === gb
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {gb} گیگابایت
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            پیش‌فرض پیام شما ۱۲ گیگابایت (چیدمان ۸+۴) است.
          </p>
        </div>

        {/* Motherboard Tier */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">چیپست مادربرد ASUS</span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'h81', label: 'اقتصادی H81 (رایج)' },
                { id: 'b85', label: 'میان‌رده B85 / H97' },
              ] as { id: MotherboardTier; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update('motherboardTier', opt.id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  assumptions.motherboardTier === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Monitor Panel */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">پنل مانیتور ۲۴ اینچ Acer</span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'tn', label: 'پنل TN اداری' },
                { id: 'ips', label: 'پنل IPS / ارگونومیک' },
              ] as { id: MonitorPanel; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update('monitorPanel', opt.id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  assumptions.monitorPanel === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bundle Discount & Case Toggle */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-slate-800">تخفیف خرید یکجا و قاب کیس</span>
          <div className="flex items-center gap-2">
            <div className="flex-1 grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {[0, 5, 10].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => update('bundleDiscountPct', pct)}
                  className={`px-2 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    assumptions.bundleDiscountPct === pct
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {pct === 0 ? 'بدون کسر' : `${pct}٪ کسر`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => update('includeCase', !assumptions.includeCase)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                assumptions.includeCase
                  ? 'bg-teal-50 text-teal-800 border-teal-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              {assumptions.includeCase ? 'با قاب کیس' : 'بدون کیس'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
