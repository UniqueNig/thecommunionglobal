import { GlowHero } from '@/components/PhotoHero';
import GiveForm from '@/components/GiveForm';
import CopyButton from '@/components/CopyButton';
import { church } from '@/content/church';
import { fill, has, PREVIEW, whatsappLink } from '@/lib/fill';

export const metadata = {
  title: 'Give',
  description: `Give your tithe, offering or partnership to ${church.name} online, safely through Paystack, or by bank transfer.`,
  alternates: { canonical: '/give/' },
};

export default function Give() {
  const g = church.giving;
  const bank = g.bank || (PREVIEW ? { bank: '[BANK NAME]', name: '[ACCOUNT NAME]', number: '[ACCOUNT NUMBER]' } : null);
  const partner = whatsappLink('Hello, I would like to become a partner.');

  const faqs = [
    ['Is it safe to give online?', 'Yes. Payments go through Paystack, a licensed payment company. We never see or keep your card details.'],
    ['Will I get a receipt?', 'Yes. Paystack sends a receipt to the email you type in, right after you give.'],
    has(g.abroad) && ['I live outside Nigeria. Can I give?', fill(g.abroad, 'ANSWER FOR GIVERS ABROAD')],
  ].filter(Boolean);

  return (
    <main>
      <GlowHero>
        <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px 48px' }}>
          <div style={{ flex: '2 1 560px' }}>
            <div className="label">Give online</div>
            <h1 className="display h1" style={{ marginTop: 12 }}>
              Give with a <span className="grad-text">cheerful heart.</span>
            </h1>
          </div>
          <p className="muted" style={{ flex: '1 1 300px', margin: 0, fontSize: 17, lineHeight: 1.6 }}>
            &ldquo;Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.&rdquo;
            <br />
            <strong style={{ color: '#fff' }}>2 Corinthians 9:7</strong>
          </p>
        </div>
      </GlowHero>

      <section className="wrap row" style={{ gap: 24, paddingBottom: 88 }}>
        <GiveForm types={g.types} amounts={g.amounts} paystackKey={g.paystackKey} />
        <div style={{ flex: '2 1 340px', display: 'flex', flexDirection: 'column', gap: 24 }}>
          {bank && (
            <div style={{ padding: 32, background: 'var(--surface)', border: '1px solid var(--line)' }}>
              <div className="label">Bank transfer</div>
              <div className="soft" style={{ marginTop: 14, fontSize: 17, lineHeight: 1.7 }}>
                {bank.bank}
                <br />
                {bank.name}
              </div>
              <div className="display" style={{ marginTop: 6, fontSize: 36, letterSpacing: '0.01em' }}>{bank.number}</div>
              {g.bank && <CopyButton text={g.bank.number} />}
            </div>
          )}
          <div className="band-grad" style={{ padding: 32 }}>
            <div className="display" style={{ fontSize: 30 }}>Become a partner</div>
            <p style={{ margin: '10px 0 18px', lineHeight: 1.6 }}>
              Partners give monthly to spread the Word.{' '}
              {fill(g.partnership, 'WHAT PARTNERS SUPPORT OR RECEIVE')}
            </p>
            {(partner || PREVIEW) && (
              <a href={partner || '#'} target="_blank" rel="noopener" className="btn btn-dark">Partner with us</a>
            )}
          </div>
        </div>
      </section>

      <section className="surface">
        <div className="wrap section">
          <h2 className="display h2-xl" style={{ marginBottom: 28 }}>Questions</h2>
          <div className="line-list">
            {faqs.map(([q, a]) => (
              <details key={q} style={{ padding: '22px 0' }}>
                <summary style={{ fontSize: 20, fontWeight: 700 }}>{q}</summary>
                <p className="muted" style={{ margin: '12px 0 0', lineHeight: 1.6, maxWidth: 760 }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
