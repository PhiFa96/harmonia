import { REVIEW_LESSON_ID } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, Button, ListGroup, ListItem } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { Columns } from '@/components/columns';
import { areaIcon } from '@/components/path-filter';
import { dueText, useDueReviews } from '@/components/review-entry';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { useContentText } from '@/content/use-content-text';
import { useLocale } from '@/i18n';
import { useLearningState } from '@/state/learning';

/** So viele fällige Einträge zeigt jede Liste; die Bühne nennt immer alle. */
const SHOWN = 10;
const POSITIONS = [2, 4, 3, 5, 4] as const;

const openCard = (id: string) => {
  router.push({ pathname: '/card-review', params: { id } });
};

/** Wiederholen: Die Bühne sagt, was fällig ist, und beginnt damit; darunter steht, worum es geht. */
export default function ReviewScreen() {
  const { t } = useTranslation();
  const text = useContentText();
  const locale = useLocale();
  const due = useDueReviews();
  const draft = useLearningState((s) => s.drafts[REVIEW_LESSON_ID]);
  const skills = due.skills.length > 0 || draft !== undefined;
  const firstCard = due.cards[0];
  const waiting = due.skills.length + due.cards.length;
  // Die gelbe Note steht für das, was jetzt dran ist; ohne fällige Wiederholung sind alle weiß.
  const notes: Omit<RibbonNote, 'at'>[] = POSITIONS.map((position, index) => ({
    position,
    accent: waiting > 0 && index === 0,
  }));
  const home = () => {
    router.dismissTo('/');
  };
  const action = skills ? (
    <Button
      variant="hero"
      label={t('review.skillsStart')}
      onPress={() => {
        router.push({ pathname: '/lesson', params: { id: REVIEW_LESSON_ID } });
      }}
    />
  ) : firstCard ? (
    <Button
      variant="hero"
      label={t('review.cardsStart')}
      onPress={() => {
        openCard(firstCard.id);
      }}
    />
  ) : (
    <Button variant="hero" label={t('lesson.home')} onPress={home} />
  );
  const skillList = due.skills.length ? (
    <Section title={t('review.skillsTitle')}>
      <ListGroup>
        {due.skills.slice(0, SHOWN).map((skill, index, shown) => (
          <ListItem
            key={skill.id}
            icon={areaIcon(skill.areaId)}
            label={text(skill.titleKey)}
            last={index === shown.length - 1}
          />
        ))}
      </ListGroup>
    </Section>
  ) : null;
  const cardList = due.cards.length ? (
    <Section title={t('review.cardsTitle')}>
      <ListGroup>
        {due.cards.slice(0, SHOWN).map((card, index, shown) => (
          <ListItem
            key={card.id}
            icon={areaIcon(
              catalogue.skills.find((skill) => skill.id === card.skillIds[0])?.areaId ?? '',
            )}
            label={text(card.titleKey)}
            accessibilityLabel={t('review.cardOpen', { title: text(card.titleKey) })}
            onPress={() => {
              openCard(card.id);
            }}
            last={index === shown.length - 1}
          />
        ))}
      </ListGroup>
    </Section>
  ) : null;
  return (
    <SubPage title={t('review.title')} intro={t('review.intro')} spread>
      {!due.ready ? (
        <AppText tone="muted">{t('path.loading')}</AppText>
      ) : (
        <>
          <BannerStage notes={notes} action={action}>
            {waiting ? (
              <BannerTitle live>{dueText(t, due)}</BannerTitle>
            ) : skills ? (
              <>
                <BannerTitle>{t('flow.resumeTitle')}</BannerTitle>
                <AppText tone="onHeroMuted">{t('flow.resumeHint')}</AppText>
              </>
            ) : (
              <>
                <BannerTitle live>
                  {t(due.learned ? 'review.emptyTitle' : 'review.newTitle')}
                </BannerTitle>
                <AppText tone="onHeroMuted">
                  {t(due.learned ? 'review.empty' : 'review.new')}
                </AppText>
                {due.nextDue === null ? null : (
                  <AppText tone="onHeroMuted">
                    {t('review.next', {
                      date: new Intl.DateTimeFormat(locale, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(due.nextDue),
                    })}
                  </AppText>
                )}
              </>
            )}
          </BannerStage>
          {due.memory ? <AppText tone="muted">{t('review.memory')}</AppText> : null}
          {skillList && cardList ? (
            <Columns first={skillList} second={cardList} />
          ) : (
            (skillList ?? cardList)
          )}
          {waiting || skills ? (
            <Button variant="ghost" label={t('lesson.home')} onPress={home} />
          ) : null}
        </>
      )}
    </SubPage>
  );
}
