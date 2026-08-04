'use client';

import Link from 'next/link';
import { useMemo, useRef } from 'react';

import { Icon } from '@/components/ui/icon';
import { Shimmer } from '@/components/ui/shimmer';
import { HomeActivitiesSection } from '@/features/home/components/home-activities-section';
import { HomeHeroScene } from '@/features/home/components/home-hero-scene';
import { PublicEventCard } from '@/features/events/components/public-event-card';
import { usePublicEvents } from '@/features/events/hooks/use-public-events';
import { useInView } from '@/hooks/use-in-view';
import { useParallaxScene } from '@/hooks/use-parallax-scene';
import { useScrollParallax } from '@/hooks/use-scroll-parallax';
import { useSectionParallax } from '@/hooks/use-section-parallax';
import { useTranslations } from '@/lib/i18n/dictionary-provider';
import { withLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';

const FEATURED_EVENT_LIMIT = 3;

function formatEventDate(startDate: string | null, locale: string): string {
  if (!startDate) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(startDate));
}

interface IHomeFeatureCardProps {
  readonly icon: 'calendar-bold' | 'gallery-bold' | 'users-group-rounded-bold';
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly actionLabel: string;
  readonly delayClass?: string;
  readonly isVisible: boolean;
  readonly size?: 'default' | 'large';
  readonly className?: string;
  readonly accent?: 'primary' | 'accent' | 'neutral';
}

function HomeFeatureCard({
  icon,
  title,
  description,
  href,
  actionLabel,
  delayClass,
  isVisible,
  size = 'default',
  className,
  accent = 'primary',
}: IHomeFeatureCardProps) {
  return (
    <article
      className={cn(
        'home-feature-card group home-reveal',
        size === 'large' && 'home-feature-card--large',
        accent === 'accent' && 'home-feature-card--accent',
        accent === 'neutral' && 'home-feature-card--neutral',
        isVisible && 'home-reveal-visible',
        delayClass,
        className,
      )}
    >
      <div className="home-feature-card__glow" aria-hidden="true" />
      <div className="home-feature-card__mesh" aria-hidden="true" />
      <div className="relative flex h-full flex-col gap-5 p-6 sm:p-7 lg:p-8">
        <span className="home-feature-card__icon">
          <Icon name={icon} className={size === 'large' ? 'text-2xl' : 'text-xl'} />
        </span>
        <div className="space-y-2">
          <h3 className={cn('font-bold tracking-tight', size === 'large' ? 'text-2xl sm:text-3xl' : 'text-xl')}>
            {title}
          </h3>
          <p className={cn('leading-relaxed text-muted-foreground', size === 'large' ? 'text-base' : 'text-sm')}>
            {description}
          </p>
        </div>
        <Link
          href={href}
          className="home-feature-card__link mt-auto inline-flex items-center gap-2 text-sm font-semibold"
        >
          {actionLabel}
          <Icon
            name="alt-arrow-down-bold"
            className="text-xs transition-transform group-hover:translate-x-0.5 rtl:-rotate-90 rtl:group-hover:-translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

function HomeMarquee() {
  const { t } = useTranslations();
  const label = t('home.title');
  const items = Array.from({ length: 8 }, (_, index) => (
    <span key={`marquee-${index}`} className="home-marquee__item">
      {label}
      <span className="home-marquee__dot" />
    </span>
  ));

  return (
    <div className="home-marquee border-y border-border/50 py-5" aria-hidden="true">
      <div className="home-marquee__track">
        {items}
        {items.map((_, index) => (
          <span key={`marquee-dup-${index}`} className="home-marquee__item">
            {label}
            <span className="home-marquee__dot" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const { t, locale } = useTranslations();
  const { getTransform, getHeroTilt } = useParallaxScene();
  const missionParallax = useScrollParallax(0.18);
  const eventsBgParallax = useScrollParallax(0.14);

  const pillarsRef = useInView<HTMLElement>();
  const eventsRef = useInView<HTMLDivElement>();
  const missionRef = useInView<HTMLElement>();
  const ctaRef = useInView<HTMLElement>();
  const eventsSectionRef = useRef<HTMLElement>(null);
  const eventsSectionProgress = useSectionParallax(eventsSectionRef);

  const featuredQuery = useMemo(
    () => ({ page: 1, limit: FEATURED_EVENT_LIMIT }),
    [],
  );

  const { data: featuredEvents, isPending: isFeaturedPending } = usePublicEvents(featuredQuery);
  const featuredItems = featuredEvents?.items ?? [];

  return (
    <div className="home-shell overflow-x-clip">
      <HomeHeroScene getTransform={getTransform} getHeroTilt={getHeroTilt} />
      <HomeMarquee />

      <HomeActivitiesSection getTransform={getTransform} />

      <section
        ref={pillarsRef.ref}
        className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"
      >
        <div
          className={cn('home-section-heading home-reveal', pillarsRef.isInView && 'home-reveal-visible')}
        >
          <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{t('home.pillarsTitle')}</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{t('home.pillarsSubtitle')}</p>
        </div>

        <div className="home-bento mt-14">
          <HomeFeatureCard
            icon="calendar-bold"
            title={t('home.eventsTitle')}
            description={t('home.eventsDescription')}
            href={withLocale(locale, '/events')}
            actionLabel={t('home.viewEvents')}
            isVisible={pillarsRef.isInView}
            size="large"
            accent="primary"
            className="home-bento__events"
          />
          <HomeFeatureCard
            icon="gallery-bold"
            title={t('home.articlesTitle')}
            description={t('home.articlesDescription')}
            href={withLocale(locale, '/articles')}
            actionLabel={t('home.viewArticles')}
            delayClass="home-reveal-delay-1"
            isVisible={pillarsRef.isInView}
            accent="accent"
            className="home-bento__articles"
          />
          <HomeFeatureCard
            icon="users-group-rounded-bold"
            title={t('home.aboutTitle')}
            description={t('home.aboutDescription')}
            href={withLocale(locale, '/about')}
            actionLabel={t('home.learnMore')}
            delayClass="home-reveal-delay-2"
            isVisible={pillarsRef.isInView}
            accent="neutral"
            className="home-bento__about"
          />
        </div>
      </section>

      <section ref={eventsSectionRef} className="home-events-section relative py-24">
        <div
          className="home-events-section__bg"
          aria-hidden="true"
          style={{
            transform: `translate3d(0, ${eventsBgParallax + eventsSectionProgress * -80}px, 0) scale(${1 + eventsSectionProgress * 0.08})`,
          }}
        />
        <span
          className="home-events-section__orb"
          aria-hidden="true"
          style={{ transform: getTransform({ scroll: 0.24, mouseX: -36, mouseY: 28 }) }}
        />

        <div ref={eventsRef.ref} className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={cn(
              'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
              'home-section-heading home-reveal',
              eventsRef.isInView && 'home-reveal-visible',
            )}
          >
            <div className="space-y-3">
              <span className="home-section-kicker home-section-kicker--inline">
                <Icon name="calendar-bold" className="text-sm" />
                {t('nav.events')}
              </span>
              <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{t('home.featuredTitle')}</h2>
              <p className="max-w-2xl text-lg text-muted-foreground">{t('home.featuredSubtitle')}</p>
            </div>
            <Link href={withLocale(locale, '/events')} className="home-link-pill shrink-0">
              {t('home.viewAllEvents')}
              <Icon name="alt-arrow-down-bold" className="text-xs rotate-90 rtl:-rotate-90" />
            </Link>
          </div>

          {isFeaturedPending ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <Shimmer className="h-[22rem] rounded-[1.25rem]" stagger={1} />
              <Shimmer className="h-[22rem] rounded-[1.25rem]" stagger={2} />
              <Shimmer className="hidden h-[22rem] rounded-[1.25rem] xl:block" stagger={3} />
            </div>
          ) : featuredItems.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featuredItems.map((eventItem, index) => (
                <div
                  key={eventItem.id}
                  className={cn(
                    'home-reveal',
                    eventsRef.isInView && 'home-reveal-visible',
                    index === 1 && 'home-reveal-delay-1',
                    index === 2 && 'home-reveal-delay-2',
                  )}
                >
                  <div
                    className="home-event-card-wrap"
                    style={{
                      transform: eventsRef.isInView
                        ? `translate3d(0, ${(1 - eventsSectionProgress) * (index + 1) * 6}px, 0)`
                        : undefined,
                    }}
                  >
                    <PublicEventCard
                    event={eventItem}
                    href={withLocale(locale, `/events/${eventItem.slug}`)}
                    dateLabel={formatEventDate(eventItem.startDate, locale)}
                    locationLabel={t('events.location')}
                    summaryFallback={t('events.noSummary')}
                    viewDetailsLabel={t('events.viewDetails')}
                  />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              className={cn(
                'glass-panel mt-12 rounded-2xl p-8 text-center',
                'home-reveal',
                eventsRef.isInView && 'home-reveal-visible',
              )}
            >
              <p className="text-lg font-semibold">{t('events.emptyTitle')}</p>
              <p className="mt-2 text-sm text-muted-foreground">{t('events.emptyDescription')}</p>
            </div>
          )}
        </div>
      </section>

      <section ref={missionRef.ref} className="relative py-28">
        <div
          className="home-mission-band"
          aria-hidden="true"
          style={{ transform: `translate3d(0, ${missionParallax}px, 0) scale(1.1)` }}
        />
        <span
          className="home-mission-ring"
          aria-hidden="true"
          style={{ transform: getTransform({ scroll: 0.16, mouseX: 28, mouseY: -20, rotate: 6 }) }}
        />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div
            className={cn(
              'home-mission-card home-reveal',
              missionRef.isInView && 'home-reveal-visible',
            )}
          >
            <span className="home-mission-quote" aria-hidden="true">"</span>
            <Icon name="gallery-bold-duotone" className="relative z-10 mx-auto text-5xl text-primary" />
            <h2 className="relative z-10 mt-8 text-3xl font-bold tracking-tight sm:text-5xl">
              {t('home.missionTitle')}
            </h2>
            <p className="relative z-10 mt-5 text-base leading-relaxed text-muted-foreground sm:text-xl">
              {t('home.missionBody')}
            </p>
          </div>
        </div>
      </section>

      <section ref={ctaRef.ref} className="relative pb-28 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={cn(
              'home-cta-band relative overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-12 sm:py-20',
              'home-reveal',
              ctaRef.isInView && 'home-reveal-visible',
            )}
          >
            <span className="home-cta-band__glow" aria-hidden="true" />
            <span
              className="home-cta-band__mesh"
              aria-hidden="true"
              style={{ transform: getTransform({ scroll: 0.08, mouseX: -24, mouseY: 16 }) }}
            />

            <div className="relative z-10 mx-auto max-w-2xl space-y-6">
              <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-5xl">
                {t('home.ctaTitle')}
              </h2>
              <p className="text-base leading-relaxed text-primary-foreground/88 sm:text-xl">
                {t('home.ctaSubtitle')}
              </p>
              <div className="flex flex-col items-center justify-center gap-3 pt-3 sm:flex-row">
                <Link href={withLocale(locale, '/events')} className="home-cta-primary home-cta-primary--on-dark">
                  {t('home.browseEvents')}
                </Link>
                <Link href={withLocale(locale, '/about')} className="home-cta-secondary home-cta-secondary--on-dark">
                  {t('home.learnMore')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
