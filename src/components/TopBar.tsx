import { Check, Copy } from 'lucide-react';

interface TopBarProps {
  copied: boolean;
  onCopyReport: () => void;
}

export function TopBar({ copied, onCopyReport }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#overview"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          تراز قیمت سخت‌افزار
        </a>

        <nav
          aria-label="پیمایش بخش‌ها"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#overview"
            className="hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            نمای کلی
          </a>
          <a
            href="#assumptions"
            className="hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            تنظیمات و ارز
          </a>
          <a
            href="#parts-table"
            className="hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            جدول قطعات
          </a>
          <a
            href="#team-analysis"
            className="hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            تحلیل تیم ۶ نفره
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCopyReport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-teal-300" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'گزارش کپی شد' : 'کپی گزارش معامله'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
