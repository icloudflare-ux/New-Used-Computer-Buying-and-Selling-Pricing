import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ExpertInsight, ExpertRoleId } from '../types/hardware';

interface TeamInsightsProps {
  insights: ExpertInsight[];
  activeRole: ExpertRoleId;
  onSelectRole: (role: ExpertRoleId) => void;
}

const ROLE_TABS: { id: ExpertRoleId; label: string }[] = [
  { id: 'all', label: 'همه نقش‌ها (۷ دیدگاه)' },
  { id: 'engineer', label: 'مهندس کامپیوتر' },
  { id: 'hardware', label: 'سخت‌افزارشناسی' },
  { id: 'importer', label: 'دلال و واردکننده' },
  { id: 'fx', label: 'صراف و ارز' },
  { id: 'buyer', label: 'خریدار حرفه‌ای' },
  { id: 'seller', label: 'فروشنده بازار' },
  { id: 'lead', label: 'کارشناس ارشد' },
];

export function TeamInsights({ insights, activeRole, onSelectRole }: TeamInsightsProps) {
  const visibleInsights =
    activeRole === 'all' ? insights : insights.filter((item) => item.id === activeRole);

  return (
    <section id="team-analysis" aria-labelledby="team-heading" className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 id="team-heading" className="text-lg font-bold text-slate-900">
            تحلیل تخصصی تیم ۶ نفره و جمع‌بندی کارشناس ارشد
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            هر نقش به‌صورت مجزا ریسک فنی، نرخ ارز، عرضه وارداتی و قدرت چانه‌زنی معامله را بررسی کرده است.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectRole(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleInsights.map((insight) => {
          const isLead = insight.id === 'lead';
          return (
            <article
              key={insight.id}
              className={`bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4 ${
                isLead ? 'md:col-span-2 bg-slate-900 text-white border-slate-900' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={isLead ? 'text-teal-300 font-semibold' : 'text-slate-500 font-medium'}>
                      {insight.groupLabel}
                    </span>
                    <span aria-hidden="true" className={isLead ? 'text-slate-600' : 'text-slate-300'}>
                      ·
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isLead
                          ? 'text-teal-300'
                          : insight.verdictTone === 'critical'
                            ? 'text-rose-700'
                            : insight.verdictTone === 'warning'
                              ? 'text-amber-700'
                              : 'text-teal-700'
                      }`}
                    >
                      {insight.verdictTone === 'nominal' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{insight.verdictBadgeText}</span>
                    </span>
                  </div>
                </div>

                <h3 className={`text-base font-bold ${isLead ? 'text-white' : 'text-slate-900'}`}>
                  {insight.roleTitle}
                </h3>

                <p className={`text-sm leading-relaxed ${isLead ? 'text-slate-200' : 'text-slate-700'}`}>
                  {insight.summary}
                </p>

                <ul className="space-y-2 pt-2 border-t border-slate-100/80">
                  {insight.keyPoints.map((point, idx) => (
                    <li
                      key={idx}
                      className={`text-xs sm:text-sm leading-relaxed flex items-start gap-2 ${
                        isLead ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                          isLead ? 'bg-teal-400' : 'bg-slate-400'
                        }`}
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
