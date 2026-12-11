import { CheckCircle2, Circle } from 'lucide-react';
import { PRE_DEAL_CHECKLIST } from '../data/valuationEngine';

interface TestChecklistProps {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
}

export function TestChecklist({ checkedIds, onToggleCheck }: TestChecklistProps) {
  const completed = checkedIds.length;
  const total = PRE_DEAL_CHECKLIST.length;

  return (
    <section
      aria-labelledby="checklist-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 id="checklist-heading" className="text-lg font-bold text-slate-900">
            چک‌لیست تست سلامت قبل از پرداخت وجه
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            اجرای این ۵ تست قبل از نهایی شدن خرید، ریسک خرابی پنهان کارت گرافیک، پاور و هارد را به حداقل می‌رساند.
          </p>
        </div>
        <div className="text-sm font-mono-num font-semibold text-teal-800">
          {completed} از {total} تست انجام شد
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {PRE_DEAL_CHECKLIST.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleCheck(item.id)}
              className="w-full text-right py-3.5 flex items-start gap-3 hover:bg-slate-50/70 px-2 rounded-lg transition-colors cursor-pointer"
            >
              <span className="mt-0.5 shrink-0">
                {isChecked ? (
                  <CheckCircle2 className="w-5 h-5 text-teal-700" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300" />
                )}
              </span>
              <span className="flex-1 space-y-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      isChecked ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {item.component}: {item.checkTitle}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 text-xs">
                    ·
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      item.severity === 'essential' ? 'text-rose-700' : 'text-slate-500'
                    }`}
                  >
                    {item.severity === 'essential' ? 'الزامی' : 'توصیه‌شده'}
                  </span>
                </span>
                <span className="block text-xs text-slate-600">
                  ابزار: {item.toolOrMethod} — معیار قبولی: {item.passCriteria}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
