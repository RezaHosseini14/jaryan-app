'use client';

import type { IconName } from '@/components/ui/icon';
import { Icon } from '@/components/ui/icon';
import type { IParallaxLayerConfig } from '@/hooks/use-parallax-scene';
import { useInView } from '@/hooks/use-in-view';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { cn } from '@/lib/utils';

interface IHomeActivitiesSectionProps {
  readonly getTransform: (config: IParallaxLayerConfig) => string;
}

interface IActivityItem {
  readonly icon: IconName;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly delayClass?: string;
}

const ACTIVITY_ITEMS: readonly IActivityItem[] = [
  {
    icon: 'calendar-bold',
    titleKey: 'home.activityCeremoniesTitle',
    descriptionKey: 'home.activityCeremoniesDescription',
  },
  {
    icon: 'users-group-rounded-bold',
    titleKey: 'home.activityConferencesTitle',
    descriptionKey: 'home.activityConferencesDescription',
    delayClass: 'home-reveal-delay-1',
  },
  {
    icon: 'music-library-2-bold-duotone',
    titleKey: 'home.activityMusicTitle',
    descriptionKey: 'home.activityMusicDescription',
    delayClass: 'home-reveal-delay-2',
  },
  {
    icon: 'video-library-bold-duotone',
    titleKey: 'home.activityVideoTitle',
    descriptionKey: 'home.activityVideoDescription',
    delayClass: 'home-reveal-delay-3',
  },
];

export function HomeActivitiesSection({ getTransform }: IHomeActivitiesSectionProps) {
  const { t } = useTranslations();
  const sectionRef = useInView<HTMLElement>();

  return (
    <section ref={sectionRef.ref} className="home-activities-section relative py-24">
      <div className="home-activities-section__bg" aria-hidden="true" />
      <span
        className="home-activities-section__orb home-activities-section__orb--a"
        aria-hidden="true"
        style={{ transform: getTransform({ scroll: 0.2, mouseX: -42, mouseY: -24 }) }}
      />
      <span
        className="home-activities-section__orb home-activities-section__orb--b"
        aria-hidden="true"
        style={{ transform: getTransform({ scroll: 0.14, mouseX: 38, mouseY: 32 }) }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            'home-section-heading mx-auto max-w-3xl text-center home-reveal',
            sectionRef.isInView && 'home-reveal-visible',
          )}
        >
          <span className="home-section-kicker home-section-kicker--inline mx-auto">
            <Icon name="gallery-bold-duotone" className="text-sm" />
            {t('home.activitiesKicker')}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{t('home.activitiesTitle')}</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t('home.activitiesSubtitle')}</p>
        </div>

        <div className="home-activity-grid mt-14">
          {ACTIVITY_ITEMS.map((item, index) => (
            <article
              key={item.titleKey}
              className={cn(
                'home-activity-card home-reveal',
                sectionRef.isInView && 'home-reveal-visible',
                item.delayClass,
              )}
            >
              <span className="home-activity-card__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="home-activity-card__icon">
                <Icon name={item.icon} className="text-2xl" />
              </span>
              <h3 className="home-activity-card__title">{t(item.titleKey)}</h3>
              <p className="home-activity-card__description">{t(item.descriptionKey)}</p>
            </article>
          ))}
        </div>

        <p
          className={cn(
            'home-activities-note mx-auto mt-12 max-w-3xl text-center home-reveal',
            sectionRef.isInView && 'home-reveal-visible',
            'home-reveal-delay-3',
          )}
        >
          {t('home.activitiesNote')}
        </p>
      </div>
    </section>
  );
}
