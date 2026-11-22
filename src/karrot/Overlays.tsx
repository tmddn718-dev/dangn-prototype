import { ActionButton, BottomSheet, Checkbox, Chip, Snackbar } from '../seed';
import { APPOINT_DAYS, APPOINT_PLACE, APPOINT_TIMES, COLOR, LABELS, QUESTIONS, REVIEW_RATES, REVIEW_TAGS, listingInfo, pickupChecklist } from './model';
import { warnSizes } from './screens/FormScreen';
import type { KarrotAppModel } from './useKarrotApp';

const divider = '1px solid var(--seed-color-stroke-neutral-muted)';

export function AskSheet({ app: { state: s, actions: a } }: { app: KarrotAppModel }) {
  const info = listingInfo(s.listing);
  const missing = [...info.empties, ...info.unknowns];
  const n = s.askSel.length;
  return (
    <BottomSheet
      contained
      title="어떤 정보가 궁금하세요?"
      description="고른 질문이 채팅 입력창에 추가돼요. 보내기 전에 고치거나 지울 수 있어요."
      onClose={a.closeSheet}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingBottom: 16 }}>
        {missing.map((k) => (
          <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '12px 0', borderBottom: divider }}>
            <Checkbox size="large" label={QUESTIONS[k]} checked={s.askSel.includes(k)} onCheckedChange={() => a.toggleAsk(k)} />
            <span className="seed-text seed-text--textStyle_t3Regular" style={{ color: COLOR.sub, paddingLeft: 32 }}>
              {info.unknowns.includes(k) ? '판매자도 모름 · ' : '미입력 · '}
              {LABELS[k]}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex' }}>
        <ActionButton variant="brandSolid" size="large" flexGrow disabled={n === 0} onClick={a.addQuestions}>
          {n ? `질문 ${n}개 추가하기` : '질문을 골라주세요'}
        </ActionButton>
      </div>
    </BottomSheet>
  );
}

export function ChangesSheet({ app: { state: s, actions: a } }: { app: KarrotAppModel }) {
  return (
    <BottomSheet contained title="변경된 정보" description="판매자가 10분 전에 수정했어요" onClose={a.closeSheet}>
      <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 16 }}>
        {s.changes.map((c) => (
          <div key={c.key} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 0', borderBottom: divider }}>
            <span className="seed-text seed-text--textStyle_t3Regular" style={{ color: COLOR.sub }}>{c.label}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="seed-text seed-text--textStyle_t4Regular" style={{ color: COLOR.sub, textDecoration: 'line-through' }}>{c.prev}</span>
              <span className="seed-text seed-text--textStyle_t5Bold">{c.cur}</span>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex' }}>
        <ActionButton variant="neutralSolid" size="large" flexGrow onClick={a.confirmChanges}>최신 정보 확인하기</ActionButton>
      </div>
    </BottomSheet>
  );
}

const chipRow = { display: 'flex', flexWrap: 'wrap', gap: 8 } as const;
const field = { display: 'flex', flexDirection: 'column', gap: 12, padding: '12px 0' } as const;

/** 약속 잡기 (T2): pick a day and time; the place is the seller's door since the buyer picks the furniture up. */
export function AppointSheet({ app: { state: s, actions: a } }: { app: KarrotAppModel }) {
  const { day, time } = s.appointSel;
  const check = pickupChecklist(s.listing);
  return (
    <BottomSheet contained title="약속 잡기" description="보리네님에게 약속을 보내요. 서로 확인하면 판매글이 예약중으로 바뀌어요." onClose={a.closeSheet}>
      <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 16 }}>
        <div style={field}>
          <span className="seed-text seed-text--textStyle_t4Bold">날짜</span>
          <div style={chipRow}>
            {APPOINT_DAYS.map((d) => (
              <Chip key={d} variant="outlineStrong" size="medium" checked={day === d} onCheckedChange={() => a.pickAppoint('day', d)}>{d}</Chip>
            ))}
          </div>
        </div>
        <div style={field}>
          <span className="seed-text seed-text--textStyle_t4Bold">시간</span>
          <div style={chipRow}>
            {APPOINT_TIMES.map((t) => (
              <Chip key={t} variant="outlineStrong" size="medium" checked={time === t} onCheckedChange={() => a.pickAppoint('time', t)}>{t}</Chip>
            ))}
          </div>
        </div>
        <div style={field}>
          <span className="seed-text seed-text--textStyle_t4Bold">장소</span>
          <span className="seed-text seed-text--textStyle_t4Regular">{APPOINT_PLACE}</span>
          {check && <span className="seed-text seed-text--textStyle_t3Regular" style={{ color: COLOR.sub }}>가져갈 때 확인 · {check}</span>}
        </div>
      </div>
      <div style={{ display: 'flex' }}>
        <ActionButton variant="brandSolid" size="large" flexGrow disabled={!day || !time} onClick={a.sendAppoint}>
          {day && time ? `${day} ${time}으로 약속 보내기` : '날짜와 시간을 골라주세요'}
        </ActionButton>
      </div>
    </BottomSheet>
  );
}

/** 거래 후기 (T4): a rating plus optional praise, including whether the furniture info was accurate. */
export function ReviewSheet({ app: { state: s, actions: a } }: { app: KarrotAppModel }) {
  const { rate, tags } = s.reviewSel;
  return (
    <BottomSheet contained title="보리네님과 거래는 어떠셨나요?" description="거래를 마쳤다면 후기를 남겨주세요. 판매글은 거래완료로 바뀌어요." onClose={a.closeSheet}>
      <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 16 }}>
        <div style={field}>
          <div style={chipRow}>
            {REVIEW_RATES.map((r) => (
              <Chip key={r} variant="outlineStrong" size="medium" checked={rate === r} onCheckedChange={() => a.pickRate(r)}>{r}</Chip>
            ))}
          </div>
        </div>
        {rate && rate !== '별로예요' && (
          <div style={field}>
            <span className="seed-text seed-text--textStyle_t4Bold">어떤 점이 좋았나요?</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {REVIEW_TAGS.map((t) => (
                <Checkbox key={t} size="large" label={t} checked={tags.includes(t)} onCheckedChange={() => a.toggleTag(t)} />
              ))}
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex' }}>
        <ActionButton variant="brandSolid" size="large" flexGrow disabled={!rate} onClick={a.sendReview}>
          {rate ? '후기 보내기' : '거래가 어땠는지 골라주세요'}
        </ActionButton>
      </div>
    </BottomSheet>
  );
}

/** Centered re-check dialog shown when the seller submits with an oversized dimension (S6). */
export function SizeDialog({ app: { state: s, actions: a } }: { app: KarrotAppModel }) {
  return (
    <div
      style={{
        position: 'absolute', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 32px', background: 'var(--seed-color-bg-overlay)',
      }}
    >
      <div
        role="alertdialog"
        aria-labelledby="size-dialog-title"
        style={{
          width: '100%', maxWidth: 326, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 24,
          padding: '28px 20px 20px', borderRadius: 20, background: 'var(--seed-color-bg-layer-floating)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 4px' }}>
          <span id="size-dialog-title" className="pretty" style={{ fontSize: 20, lineHeight: '27px', fontWeight: 600 }}>
            입력한 크기를 다시 확인해 주세요
          </span>
          <span className="pretty" style={{ fontSize: 14, lineHeight: '20px', color: COLOR.muted }}>
            {warnSizes(s.form)}로 입력했어요. 일반적인 가구보다 커요. 이 크기가 맞나요?
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex' }}>
            <ActionButton variant="neutralWeak" size="large" flexGrow onClick={a.sizeEdit}>다시 입력하기</ActionButton>
          </div>
          <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex' }}>
            <ActionButton variant="neutralSolid" size="large" flexGrow onClick={a.sizeOkProceed}>맞아요</ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Height of each screen's fixed bottom bar, so the snackbar sits 16px above it. */
const BOTTOM_BAR: Record<string, number> = { home: 64, chats: 64, chat: 61, detail: 77, write: 77, edit: 77, review: 77, search: 0 };

export function SnackbarSlot({ app: { state: s } }: { app: KarrotAppModel }) {
  if (!s.snack) return null;
  const bottom = `calc(${(BOTTOM_BAR[s.screen] ?? 77) + 16}px + env(safe-area-inset-bottom, 0px))`;
  return (
    <div role="status" style={{ position: 'absolute', left: 16, right: 16, bottom, display: 'flex', justifyContent: 'center', zIndex: 10 }}>
      <Snackbar message={s.snack.msg} actionLabel={s.snack.actionLabel} onAction={s.snack.onAction} />
    </div>
  );
}
