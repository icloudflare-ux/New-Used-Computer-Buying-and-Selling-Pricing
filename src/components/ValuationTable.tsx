import { useState } from 'react';
import { AlertTriangle, CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { CATEGORY_LABELS, CONDITION_OPTIONS, HARDWARE_CATALOG } from '../data/hardwareCatalog';
import {
  formatRial,
  formatToman,
  formatUsd,
  getConditionLabel,
  normalizeDigits,
} from '../data/valuationEngine';
import {
  EvaluatedPartRow,
  PartCategory,
  PartCondition,
  SelectedPartRow,
  ValuationSummary,
} from '../types/hardware';

interface ValuationTableProps {
  summary: ValuationSummary;
  usdRateToman: number | null;
  bundleDiscountPct: number;
  onUpdateRow: (rowId: string, patch: Partial<SelectedPartRow>) => void;
  onRemoveRow: (rowId: string) => void;
  onAddCustomPart: (part: Omit<SelectedPartRow, 'rowId'>) => void;
}

export function ValuationTable({
  summary,
  usdRateToman,
  bundleDiscountPct,
  onUpdateRow,
  onRemoveRow,
  onAddCustomPart,
}: ValuationTableProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategory, setNewCategory] = useState<PartCategory>('gpu');
  const [newModelId, setNewModelId] = useState<string>('gpu-rtx3060-12g');
  const [modelSearch, setModelSearch] = useState('');
  const [customName, setCustomName] = useState('');
  const [customBasePrice, setCustomBasePrice] = useState('');
  const [newCondition, setNewCondition] = useState<PartCondition>('used');
  const [newHealth, setNewHealth] = useState<number>(85);

  const modelsForNewCategory = HARDWARE_CATALOG.filter((m) => {
    if (m.category !== newCategory) return false;
    if (!modelSearch.trim()) return true;
    const q = modelSearch.trim().toLowerCase();
    return m.name.toLowerCase().includes(q) || m.specLabel.toLowerCase().includes(q);
  });

  const handleCategoryChange = (cat: PartCategory) => {
    setNewCategory(cat);
    setModelSearch('');
    const matches = HARDWARE_CATALOG.filter((m) => m.category === cat);
    setNewModelId(matches.length > 0 ? matches[0].id : 'custom');
  };

  const handleAddConditionChange = (cond: PartCondition) => {
    setNewCondition(cond);
    const found = CONDITION_OPTIONS.find((c) => c.id === cond);
    if (found) setNewHealth(found.defaultHealth);
  };

  const handleCreatePart = (e: React.FormEvent) => {
    e.preventDefault();
    const isCustom = newModelId === 'custom';
    if (isCustom && !customName.trim()) return;

    let approxUsd = 15;
    if (isCustom) {
      const numericVal = Number(normalizeDigits(customBasePrice)) || 0;
      if (usdRateToman && usdRateToman > 0) {
        approxUsd = Math.max(0.5, Number((numericVal / usdRateToman).toFixed(2)));
      } else {
        approxUsd = Math.max(0.5, numericVal || 15);
      }
    }

    onAddCustomPart({
      category: newCategory,
      categoryLabel: CATEGORY_LABELS[newCategory],
      modelId: newModelId,
      customName: isCustom ? customName.trim() : undefined,
      customBaseBuyUsd: isCustom ? approxUsd : undefined,
      condition: newCondition,
      healthPct: newHealth,
      included: true,
    });

    setCustomName('');
    setCustomBasePrice('');
    setShowAddForm(false);
  };

  const handleRowConditionChange = (rowId: string, cond: PartCondition) => {
    const preset = CONDITION_OPTIONS.find((c) => c.id === cond);
    onUpdateRow(rowId, {
      condition: cond,
      healthPct: preset ? preset.defaultHealth : 85,
    });
  };

  const renderStatusText = (row: EvaluatedPartRow) => {
    if (row.condition === 'broken') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>خراب · قیمت اوراقی</span>
        </span>
      );
    }
    if (row.riskLevel === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>سلامت بحرانی</span>
        </span>
      );
    }
    if (row.riskLevel === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>نیازمند بررسی</span>
        </span>
      );
    }
    return <span className="text-xs font-medium text-teal-700">{getConditionLabel(row.condition)}</span>;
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
            انتخاب قطعات، وضعیت سلامت و جدول قیمت‌گذاری ({HARDWARE_CATALOG.length} مدل بازار)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            مدل هر قطعه، وضعیت (نو، در حد نو، دست دوم یا خراب) و درصد سلامت را انتخاب کنید؛ هر ردیف را هم می‌توانید مستقیم حذف یا غیرفعال کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'بستن فرم افزودن' : 'افزودن قطعه جدید'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreatePart}
          className="bg-slate-50 border-b border-slate-200 px-5 py-5 sm:px-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">دسته‌بندی قطعه</label>
              <select
                value={newCategory}
                onChange={(e) => handleCategoryChange(e.target.value as PartCategory)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {(Object.keys(CATEGORY_LABELS) as PartCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">جستجو در مدل‌ها</label>
              <input
                type="text"
                placeholder="مثلاً 3060 یا i5 یا ASUS..."
                value={modelSearch}
                onChange={(e) => {
                  const q = e.target.value;
                  setModelSearch(q);
                  const filtered = HARDWARE_CATALOG.filter(
                    (m) =>
                      m.category === newCategory &&
                      (!q.trim() ||
                        m.name.toLowerCase().includes(q.trim().toLowerCase()) ||
                        m.specLabel.toLowerCase().includes(q.trim().toLowerCase()))
                  );
                  if (filtered.length > 0) {
                    setNewModelId(filtered[0].id);
                  } else {
                    setNewModelId('custom');
                  }
                }}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="flex flex-col gap-1.5 lg:col-span-2">
              <label className="text-xs font-semibold text-slate-700">مدل از لیست یا تعریف دلخواه</label>
              <select
                value={newModelId}
                onChange={(e) => setNewModelId(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {modelsForNewCategory.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
                <option value="custom">قطعه دلخواه (وارد کردن نام و قیمت)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">وضعیت</label>
              <select
                value={newCondition}
                onChange={(e) => handleAddConditionChange(e.target.value as PartCondition)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {CONDITION_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">سلامت</span>
                  <span className="font-mono-num text-teal-700 font-semibold">{newHealth}٪</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={newHealth}
                  onChange={(e) => setNewHealth(Number(e.target.value))}
                  className="w-full accent-teal-700 cursor-pointer"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                افزودن
              </button>
            </div>
          </div>

          {newModelId === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">نام قطعه دلخواه</label>
                <input
                  type="text"
                  required
                  placeholder="مثلاً: اسپیکر Edifier یا کارت شبکه Wi-Fi"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {usdRateToman
                    ? 'قیمت پایه دست‌دوم (تومان)'
                    : 'قیمت پایه دست‌دوم به دلار (چون نرخ دلار خالی است)'}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  required
                  placeholder={usdRateToman ? 'مثلاً 3500000' : 'مثلاً 25'}
                  value={customBasePrice}
                  onChange={(e) => setCustomBasePrice(normalizeDigits(e.target.value))}
                  className="px-3 py-2 text-xs font-mono-num bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          )}
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 pr-5 pl-2 whitespace-nowrap">فعال / حذف</th>
              <th className="py-3 px-3 min-w-[235px]">قطعه و مدل انتخابی</th>
              <th className="py-3 px-3 min-w-[245px]">وضعیت (نو تا خراب)</th>
              <th className="py-3 px-3 min-w-[145px]">میزان سلامت</th>
              <th className="py-3 px-3 whitespace-nowrap">بازه خرید (تومان / $)</th>
              <th className="py-3 pl-5 pr-3 whitespace-nowrap">بازه فروش (تومان / $)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {summary.rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                  لیست قطعات خالی است. از دکمه «افزودن قطعه جدید» در بالا برای اضافه کردن قطعات استفاده کنید.
                </td>
              </tr>
            ) : (
              summary.rows.map((row) => {
                const categoryModels = HARDWARE_CATALOG.filter(
                  (m) => m.category === row.category
                );
                const isCustomRow = row.modelId === 'custom';

                return (
                  <tr
                    key={row.rowId}
                    className={`transition-colors ${
                      row.included ? 'hover:bg-slate-50/70' : 'bg-slate-50/50 opacity-55'
                    }`}
                  >
                    <td className="py-4 pr-5 pl-2 align-top whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateRow(row.rowId, { included: !row.included })}
                          title={row.included ? 'غیرفعال کردن در جمع' : 'فعال کردن در جمع'}
                          aria-label={`${row.included ? 'غیرفعال کردن' : 'فعال کردن'} ${row.displayName}`}
                          className="text-slate-600 hover:text-teal-700 cursor-pointer p-1.5 rounded-md hover:bg-slate-100"
                        >
                          {row.included ? (
                            <CheckSquare className="w-4 h-4 text-teal-700" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveRow(row.rowId)}
                          title="حذف کامل قطعه از لیست"
                          aria-label={`حذف ${row.displayName}`}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف</span>
                        </button>
                      </div>
                    </td>

                    {/* Category + Model Selector */}
                    <td className="py-4 px-3 align-top">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                        <span className="font-semibold text-slate-700">{row.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        {renderStatusText(row)}
                      </div>

                      {isCustomRow ? (
                        <div className="font-semibold text-slate-900">{row.displayName}</div>
                      ) : (
                        <select
                          aria-label={`انتخاب مدل ${row.categoryLabel}`}
                          value={row.modelId}
                          onChange={(e) => onUpdateRow(row.rowId, { modelId: e.target.value })}
                          className="w-full max-w-[275px] px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
                        >
                          {categoryModels.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      )}

                      <div className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                        {row.riskNote}
                      </div>
                    </td>

                    {/* Condition Selector */}
                    <td className="py-4 px-3 align-top">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                        {CONDITION_OPTIONS.map((opt) => {
                          const active = row.condition === opt.id;
                          const activeStyle =
                            opt.id === 'broken'
                              ? 'bg-rose-600 text-white'
                              : opt.id === 'new'
                                ? 'bg-teal-700 text-white'
                                : opt.id === 'like_new'
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-white text-slate-900 shadow-xs';
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleRowConditionChange(row.rowId, opt.id)}
                              className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                active ? activeStyle : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.id === 'new'
                                ? 'نو'
                                : opt.id === 'like_new'
                                  ? 'در حد نو'
                                  : opt.id === 'used'
                                    ? 'دست دوم'
                                    : 'خراب'}
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    {/* Health Percentage Slider */}
                    <td className="py-4 px-3 align-top">
                      <div className="space-y-1.5 max-w-[155px]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">سلامت:</span>
                          <span
                            className={`font-mono-num font-bold ${
                              row.healthPct >= 85
                                ? 'text-teal-700'
                                : row.healthPct >= 65
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                            }`}
                          >
                            {row.healthPct}٪
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label={`درصد سلامت ${row.displayName}`}
                          min={0}
                          max={100}
                          step={5}
                          value={row.healthPct}
                          onChange={(e) =>
                            onUpdateRow(row.rowId, { healthPct: Number(e.target.value) })
                          }
                          className="w-full accent-teal-700 cursor-pointer"
                        />
                      </div>
                    </td>

                    {/* Buy Price */}
                    <td className="py-4 px-3 align-top whitespace-nowrap">
                      {row.buyTomanMin !== null && row.buyTomanMax !== null ? (
                        <>
                          <div className="font-mono-num font-semibold text-slate-900">
                            {formatToman(row.buyTomanMin)} – {formatToman(row.buyTomanMax)}
                            <span className="text-[11px] font-normal text-slate-500 mr-1">
                              تومان
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                            {formatUsd(row.buyUsdMin)} – {formatUsd(row.buyUsdMax)} دلار
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400">
                            {formatRial(row.buyTomanMin)} – {formatRial(row.buyTomanMax)} ریال
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-xs font-medium text-amber-700">
                            نرخ دلار را وارد کنید
                          </div>
                          <div className="text-xs font-mono-num text-slate-700 mt-0.5">
                            {formatUsd(row.buyUsdMin)} – {formatUsd(row.buyUsdMax)} دلار
                          </div>
                        </>
                      )}
                    </td>

                    {/* Sell Price */}
                    <td className="py-4 pl-5 pr-3 align-top whitespace-nowrap">
                      {row.sellTomanMin !== null && row.sellTomanMax !== null ? (
                        <>
                          <div className="font-mono-num font-semibold text-teal-800">
                            {formatToman(row.sellTomanMin)} – {formatToman(row.sellTomanMax)}
                            <span className="text-[11px] font-normal text-slate-500 mr-1">
                              تومان
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                            {formatUsd(row.sellUsdMin)} – {formatUsd(row.sellUsdMax)} دلار
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400">
                            {formatRial(row.sellTomanMin)} – {formatRial(row.sellTomanMax)} ریال
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-xs font-medium text-amber-700">
                            نرخ دلار را وارد کنید
                          </div>
                          <div className="text-xs font-mono-num text-teal-800 mt-0.5">
                            {formatUsd(row.sellUsdMin)} – {formatUsd(row.sellUsdMax)} دلار
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot>
            <tr className="bg-slate-900 text-white">
              <td className="py-4 pr-5 pl-2" />
              <td className="py-4 px-3" colSpan={2}>
                <div className="font-bold text-sm">جمع کل قطعات انتخاب‌شده</div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {summary.rows.filter((r) => r.included).length} قطعه فعال · میانگین سلامت{' '}
                  {summary.averageHealthPct}٪
                  {bundleDiscountPct > 0
                    ? ` · ${bundleDiscountPct}٪ تخفیف یکجا روی خرید`
                    : ''}
                </div>
              </td>
              <td className="py-4 px-3 text-xs font-mono-num text-slate-300 whitespace-nowrap">
                {usdRateToman ? `نرخ: ${formatToman(usdRateToman)} ت` : 'نرخ دلار: خالی'}
              </td>
              <td className="py-4 px-3 whitespace-nowrap">
                {summary.buyTomanMin !== null && summary.buyTomanMax !== null ? (
                  <div className="font-mono-num font-bold text-sm">
                    {formatToman(summary.buyTomanMin)} – {formatToman(summary.buyTomanMax)} تومان
                  </div>
                ) : (
                  <div className="text-xs font-medium text-amber-300">نرخ دلار را وارد کنید</div>
                )}
                <div className="text-[11px] font-mono-num text-slate-300 mt-0.5">
                  {formatUsd(summary.finalBuyUsdMin)} – {formatUsd(summary.finalBuyUsdMax)} دلار
                </div>
              </td>
              <td className="py-4 pl-5 pr-3 whitespace-nowrap">
                {summary.sellTomanMin !== null && summary.sellTomanMax !== null ? (
                  <div className="font-mono-num font-bold text-sm text-teal-300">
                    {formatToman(summary.sellTomanMin)} – {formatToman(summary.sellTomanMax)} تومان
                  </div>
                ) : (
                  <div className="text-xs font-medium text-amber-300">نرخ دلار را وارد کنید</div>
                )}
                <div className="text-[11px] font-mono-num text-slate-300 mt-0.5">
                  {formatUsd(summary.sellUsdMin)} – {formatUsd(summary.sellUsdMax)} دلار
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
