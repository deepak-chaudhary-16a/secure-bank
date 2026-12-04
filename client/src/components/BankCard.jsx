import { useState } from 'react';
import { Snowflake, Wifi } from 'lucide-react';
import { fmtCard, maskCard } from '../utils';

function Network({ n }) {
  if (n === 'visa') return <span style={{ font: 'italic 800 24px Sora', letterSpacing: '-.04em' }}>VISA</span>;
  if (n === 'mastercard') return <span className="mc"><i /><i /></span>;
  return (
    <span style={{ font: '800 17px Sora', letterSpacing: '-.02em' }}>
      Ru<span style={{ color: '#ffb547' }}>Pay</span>
    </span>
  );
}

export default function BankCard({ card, reveal = false, cvv, flippable = true }) {
  const [flipped, setFlipped] = useState(false);
  const frozen = card.status === 'frozen';
  return (
    <div className="bcard-wrap" onClick={() => flippable && setFlipped((f) => !f)}>
      <div className={`bcard ${flipped ? 'flipped' : ''}`}>
        <div className={`bface ct-${card.theme % 5}`}>
          {frozen && (
            <div className="frozen-veil">
              <div>
                <Snowflake size={34} style={{ display: 'block', margin: '0 auto 6px' }} />
                FROZEN
              </div>
            </div>
          )}
          <div className="row between" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ font: '800 16px Sora', letterSpacing: '-.03em' }}>Secure Bank</div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase', opacity: 0.85 }}>{card.kind}</div>
          </div>
          <div className="row" style={{ position: 'relative', zIndex: 1 }}>
            <div className="chip-ic" />
            <Wifi size={22} style={{ transform: 'rotate(90deg)', opacity: 0.8 }} />
          </div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="bnum">{reveal ? fmtCard(card.number) : maskCard(card.number)}</div>
            <div className="row between" style={{ marginTop: 14, alignItems: 'flex-end' }}>
              <div>
                <div style={{ fontSize: 9, opacity: 0.7, letterSpacing: '.12em', fontWeight: 700 }}>CARD HOLDER</div>
                <div style={{ fontWeight: 700, fontSize: 13.5, letterSpacing: '.06em' }}>{card.holder}</div>
              </div>
              <div>
                <div style={{ fontSize: 9, opacity: 0.7, letterSpacing: '.12em', fontWeight: 700 }}>EXPIRES</div>
                <div className="mono" style={{ fontWeight: 600, fontSize: 13.5 }}>{card.expiry}</div>
              </div>
              <Network n={card.network} />
            </div>
          </div>
        </div>
        <div className={`bface back ct-${card.theme % 5}`}>
          <div className="bstrip" />
          <div className="bsign">
            <div className="sig" />
            <div className="cvv">{cvv || '•••'}</div>
          </div>
          <p style={{ padding: '18px 22px', fontSize: 10.5, opacity: 0.8, lineHeight: 1.5, position: 'relative', zIndex: 1 }}>
            This card is issued by Secure Bank. Use of this card is subject to the terms &amp; conditions. If found, please call 1800-NOVA-BANK.
            {!cvv && ' CVV is shown only once, when the card is issued.'}
          </p>
        </div>
      </div>
    </div>
  );
}
