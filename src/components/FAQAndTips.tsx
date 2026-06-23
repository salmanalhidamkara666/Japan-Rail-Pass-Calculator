import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Lightbulb, Ticket, ShieldAlert, Luggage, Clock, CheckCircle } from 'lucide-react';

interface FAQAndTipsProps {
  lang: 'en' | 'ja';
}

export const FAQAndTips: React.FC<FAQAndTipsProps> = ({ lang }) => {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const faqs = [
    {
      q: lang === 'en' ? 'Is Green Car included?' : 'グリーンパス用（ファーストクラス）は何が含まれますか？',
      a: lang === 'en' 
        ? 'Yes, if you purchase the Premium "Green Car" JR Pass, you can reserve seats inside the luxurious Green Cars (First Class) of Shinkansens and Limited Express trains for free. If you have an Ordinary Pass, accessing the Green Car requires paying seat and track surcharges.'
        : 'はい、「グリーンクラス用」のJRパスをお持ちであれば、新幹線や特急のグリーン車（ファーストクラス）を無料かつ無制限で座席指定することができます。普通車パスをお持ちの方がグリーン車に乗車する場合は、特急料金とグリーン料金を追加で支払う必要があります。'
    },
    {
      q: lang === 'en' ? 'Can I ride the Nozomi and Mizuho Shinkansen trains?' : '「のぞみ」や「みずほ」には乗車できますか？',
      a: lang === 'en'
        ? 'Nationwide JR Passes do not cover Nozomi and Mizuho trains natively by default. To ride them, you must purchase a supplementary Special Ticket. However, you can ride the Hikari and Sakura Shinkansens for 100% FREE. They run on the exact same tracks, go just as fast, but make only a few additional stops'
        : '全国版JRパスは通常「のぞみ」「みずほ」の乗車をカバーしていません。乗車の際は、乗車駅の切符売り場で特別追加券（のぞみ・みずほ割増切符）を購入する必要があります。代わりに追加代金なしで「ひかり」や「さくら」に100％無料で乗車可能です。同じ線路を走り、最高速度もほぼ同様です。'
    },
    {
      q: lang === 'en' ? 'Can I make seat reservations in advance?' : '事前に無料で座席を予約できますか？',
      a: lang === 'en'
        ? 'Yes! Once you activate and exchange your pass voucher in Japan, you can make unlimited seat reservations for free. You can do this at any JR Ticket Office ("Midori-no-Madoguchi"), automatic ticket machines, or via the official JR reservation website.'
        : 'はい！日本国内のJR窓口でパスの引換とアクティベーションを済ませた後は、JR券売機、主要駅の「みどりの窓口」、あるいは指定のオンラインシステム上で、何回でも無料で座席（指定席）を予約できます。'
    },
    {
      q: lang === 'en' ? 'Who is eligible to purchase the Japan Rail Pass?' : 'JRチケットやパスを購入できる対象者は？',
      a: lang === 'en'
        ? 'The Japan Rail Pass is strictly limited to international tourists who enter Japan under the visa status of "Temporary Visitor" (tourist stamp, usually valid for 15, 30, or 90 days). Residents, foreign exchange students, or workers in Japan are ineligible.'
        : 'JRパスは、入国審査官から「短期滞在」の在留資格（観光スタンプ）を受けた外国人観光客のみが購入利用できます。日本在住、留学ビザ、および就労ビザ等をお持ちの方は一切利用できません。'
    }
  ];

  const tips = [
    {
      title: lang === 'en' ? 'Reserve Seats Early' : '指定席の予約はお早めに',
      desc: lang === 'en' 
        ? 'Reserve tickets early if traveling during peak seasons (Cherry Blossom in Apr, Golden Week in May, Obon in Aug, or New Year). It is also required for Shinkansen trains with oversized baggage.'
        : '桜シーズン（4月）、ゴールデンウィーク（5月）、お盆（8月）、年末年始などの繁忙期は大変混雑します。特大荷物スペースを希望する場合も事前に指定席をご予約ください。',
      icon: <Ticket className="text-emerald-400 shrink-0" size={18} />
    },
    {
      title: lang === 'en' ? 'Travel Light & Forward Luggage' : '手荷物は薄く、配送サービスを推奨',
      desc: lang === 'en'
        ? 'Train cars have overhead shelf space, but large bags can be difficult. We recommend using luggage forwarding ("Takuhaibin") to ship luggage directly from hotel to hotel for ¥2,000–¥3,000.'
        : '車内の荷物棚スペースには限りがあります。ホテル間荷物配送（手ぶら便・ヤマト宅急便など）を活用し、1個あたり2,000円〜3,000円でスマートに送るのがおすすめです。',
      icon: <Luggage className="text-emerald-400 shrink-0" size={18} />
    },
    {
      title: lang === 'en' ? 'Activate Strategically' : '開始日は戦略的に調節しよう',
      desc: lang === 'en'
        ? 'You do not have to activate your pass on your landing date! Settle in Tokyo using local ic cards (Suica) for a few days, then trigger your pass when starting long Shinkansen stretches.'
        : '来日初日からパスをすぐにアクティベートする必要はありません！東京の滞在初期はSuicaやメトロ定期券を利用し、長距離の新幹線移動が発生する日から開始するとお得です。',
      icon: <CheckCircle className="text-emerald-400 shrink-0" size={18} />
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Accordions FAQ */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
        <h3 className="text-lg font-extrabold tracking-tight text-slate-100 flex items-center gap-2 font-sans">
          <HelpCircle className="text-emerald-500" size={20} />
          {lang === 'en' ? 'Frequently Asked Questions' : 'よくある質問'}
        </h3>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openFAQ === idx;
            return (
              <div 
                key={idx} 
                className={`border rounded-2xl transition-all duration-200 overflow-hidden ${
                  isOpen ? 'bg-slate-950/60 border-emerald-500/30' : 'bg-slate-950/20 border-slate-800 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFAQ(isOpen ? null : idx)}
                  className="w-full p-4 flex items-center justify-between text-left font-sans text-xs font-bold text-slate-100 select-none cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp size={16} className="text-emerald-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 font-sans text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Travel Advice Side */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
        <h3 className="text-lg font-extrabold tracking-tight text-slate-100 flex items-center gap-2 font-sans">
          <Lightbulb className="text-amber-400" size={20} />
          {lang === 'en' ? 'Pro Travel Advice & Hacks' : 'プロの日本鉄道旅行ハック'}
        </h3>

        <div className="space-y-4">
          {tips.map((tip, idx) => (
            <div key={idx} className="flex gap-3 bg-slate-950/30 border border-slate-800 p-4 rounded-2xl">
              <div className="mt-0.5">{tip.icon}</div>
              <div className="space-y-1">
                <h4 className="text-xs font-extrabold text-slate-100 font-sans">
                  {tip.title}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  {tip.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
