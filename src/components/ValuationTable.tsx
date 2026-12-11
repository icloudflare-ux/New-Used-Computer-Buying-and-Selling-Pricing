import { AlertTriangle, CheckSquare, Square } from 'lucide-react';
import { formatRial, formatToman, formatUsd, toToman } from '../data/valuationEngine';
import { ComponentValuation, ValuationSummary } from '../types/hardware';

interface ValuationTableProps {
  summary: ValuationSummary;
  usdRateToman: number;
  bundleDiscountPct: number;
  onToggleItem: (id: string) => void;
}

export function ValuationTable({
  summary,
  usdRateToman,
  bundleDiscountPct,
  onToggleItem,
}: ValuationTableProps) {
  const renderRiskLabel = (item: ComponentValuation) => {
    if (item.riskLevel === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>ریسک بالا</span>
        </span>
      );
    }
    if (item.riskLevel === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>نیازمند تست / بررسی</span>
        </span>
      );
    }
    return <span className="text-xs font-medium text-teal-700">وضعیت نرمال</span>;
  };

  return (
    <section
      id="parts-table"
      aria-labelledby="parts-table-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-5 sm:px-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="parts-table-heading" className="text-lg font-bold text-slate-900">
            جدول تفکیکی قیمت خرید و فروش قطعات
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            فرمول محاسبه صراف: ارزش دلاری قطعه × {formatToman(usdRateToman)} تومان
            {bundleDiscountPct > 0
              ? ` · در جمع کل خرید، ${bundleDiscountPct}٪ تخفیف معامله یکجا لحاظ شده است`
              : ''}
          </p>
        </div>
        <div className="text-xs text-slate-500">
          تیک هر قطعه را بردارید تا اثر آن در جمع کل حذف شود
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 pr-5 pl-3 w-10">انتخاب</th>
              <th className="py-3 px-3">قطعه و مشخصات</th>
              <th className="py-3 px-3 whitespace-nowrap">ارزیابی فنی</th>
              <th className="py-3 px-3 whitespace-nowrap">بازه خرید (تومان)</th>
              <th className="py-3 px-3 whitespace-nowrap">بازه خرید ($)</th>
              <th className="py-3 px-3 whitespace-nowrap">بازه فروش مصرف‌کننده (تومان)</th>
              <th className="py-3 pl-5 pr-3 whitespace-nowrap">فروش ($)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {summary.items.map((item) => {
              const buyMinT = toToman(item.buyUsdMin, usdRateToman);
              const buyMaxT = toToman(item.buyUsdMax, usdRateToman);
              const sellMinT = toToman(item.sellUsdMin, usdRateToman);
              const sellMaxT = toToman(item.sellUsdMax, usdRateToman);

              return (
                <tr
                  key={item.id}
                  className={`transition-colors ${
                    item.included ? 'hover:bg-slate-50/70' : 'bg-slate-50/50 opacity-50'
                  }`}
                >
                  <td className="py-3.5 pr-5 pl-3 align-top">
                    <button
                      type="button"
                      onClick={() => onToggleItem(item.id)}
                      aria-label={`${item.included ? 'حذف' : 'افزودن'} ${item.name}`}
                      className="text-slate-600 hover:text-teal-700 cursor-pointer p-1"
                    >
                      {item.included ? (
                        <CheckSquare className="w-4 h-4 text-teal-700" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </td>
                  <td className="py-3.5 px-3 align-top min-w-[240px]">
                    <div className="font-semibold text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{item.specLabel}</div>
                    <div className="text-xs text-slate-500 mt-1">{item.riskNote}</div>
                  </td>
                  <td className="py-3.5 px-3 align-top whitespace-nowrap">
                    <div>{renderRiskLabel(item)}</div>
                    <div className="text-xs text-slate-500 mt-1">{item.category}</div>
                  </td>
                  <td className="py-3.5 px-3 align-top whitespace-nowrap">
                    <div className="font-mono-num font-semibold text-slate-900">
                      {formatToman(buyMinT)} – {formatToman(buyMaxT)}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-400 mt-0.5">
                      {formatRial(buyMinT)} – {formatRial(buyMaxT)} ریال
                    </div>
                  </td>
                  <td className="py-3.5 px-3 align-top whitespace-nowrap font-mono-num text-slate-700">
                    {formatUsd(item.buyUsdMin)} – {formatUsd(item.buyUsdMax)}
                  </td>
                  <td className="py-3.5 px-3 align-top whitespace-nowrap">
                    <div className="font-mono-num font-semibold text-teal-800">
                      {formatToman(sellMinT)} – {formatToman(sellMaxT)}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-400 mt-0.5">
                      {formatRial(sellMinT)} – {formatRial(sellMaxT)} ریال
                    </div>
                  </td>
                  <td className="py-3.5 pl-5 pr-3 align-top whitespace-nowrap font-mono-num text-slate-700">
                    {formatUsd(item.sellUsdMin)} – {formatUsd(item.sellUsdMax)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-slate-900 text-white">
              <td className="py-4 pr-5 pl-3" />
              <td className="py-4 px-3">
                <div className="font-bold text-sm">جمع کل مجموعه انتخاب‌شده</div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {bundleDiscountPct > 0
                    ? `با احتساب ${bundleDiscountPct}٪ کسر خرید یکجا در ستون خرید`
                    : 'بدون کسر خرید یکجا (جمع تکی قطعات)'}
                </div>
              </td>
              <td className="py-4 px-3 text-xs text-slate-300 whitespace-nowrap">
                {summary.items.filter((i) => i.included).length} قطعه فعال
              </td>
              <td className="py-4 px-3 whitespace-nowrap">
                <div className="font-mono-num font-bold text-sm">
                  {formatToman(summary.buyTomanMin)} – {formatToman(summary.buyTomanMax)}
                </div>
                <div className="text-[11px] font-mono-num text-slate-300 mt-0.5">
                  {formatRial(summary.buyTomanMin)} – {formatRial(summary.buyTomanMax)} ریال
                </div>
              </td>
              <td className="py-4 px-3 whitespace-nowrap font-mono-num text-sm text-slate-200">
                {formatUsd(summary.finalBuyUsdMin)} – {formatUsd(summary.finalBuyUsdMax)}
              </td>
              <td className="py-4 px-3 whitespace-nowrap">
                <div className="font-mono-num font-bold text-sm text-teal-300">
                  {formatToman(summary.sellTomanMin)} – {formatToman(summary.sellTomanMax)}
                </div>
                <div className="text-[11px] font-mono-num text-slate-300 mt-0.5">
                  {formatRial(summary.sellTomanMin)} – {formatRial(summary.sellTomanMax)} ریال
                </div>
              </td>
              <td className="py-4 pl-5 pr-3 whitespace-nowrap font-mono-num text-sm text-slate-200">
                {formatUsd(summary.sellUsdMin)} – {formatUsd(summary.sellUsdMax)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
