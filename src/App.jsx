import { useEffect, useState } from 'react';
import { applyMode, Mode } from '@cloudscape-design/global-styles';
import TopNavigation from '@cloudscape-design/components/top-navigation';
import Container from '@cloudscape-design/components/container';
import Header from '@cloudscape-design/components/header';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Box from '@cloudscape-design/components/box';
import Badge from '@cloudscape-design/components/badge';
import ColumnLayout from '@cloudscape-design/components/column-layout';
import Link from '@cloudscape-design/components/link';
import Button from '@cloudscape-design/components/button';
import KeyValuePairs from '@cloudscape-design/components/key-value-pairs';

import Scene from './Scene';
import { getHoliday, HOLIDAYS } from './Decor';
import { profile, places, jobs, education, projects, skills } from './data';
import { fetchAllWeather, KINDS, KIND_LABEL, localMinutes, isGoldenHour } from './weather';

const prefersDark = () => {
  const saved = localStorage.getItem('theme');
  return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
};

// Rough local daytime from longitude, used until (or if) live weather arrives.
const guessIsDay = ({ lon }) => {
  const h = (new Date().getUTCHours() + new Date().getUTCMinutes() / 60 + lon / 15 + 48) % 24;
  return h >= 7 && h < 18;
};
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useWeather() {
  const [byPlace, setByPlace] = useState({});
  useEffect(() => {
    const keys = [...new Set([...jobs.map((j) => j.place), ...education.map((e) => e.place)])];
    fetchAllWeather(Object.fromEntries(keys.map((k) => [k, places[k]])))
      .then((all) => setByPlace(Object.fromEntries(keys.map((k) => [k, { status: 'ok', data: all[k] }]))))
      .catch(() => setByPlace(Object.fromEntries(keys.map((k) => [k, { status: 'error' }]))));
  }, []);
  return byPlace;
}

function useActiveJob() {
  const [active, setActive] = useState(jobs[0].id);
  useEffect(() => {
    const els = document.querySelectorAll('[data-job]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.job));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function JobCard({ job, active }) {
  return (
    <div className={`job ${active ? 'active' : ''}`}>
      <Container
        header={
          <Header variant="h2" description={job.team}>
            {job.company}
          </Header>
        }
      >
        <SpaceBetween size="m">
          <SpaceBetween size="xxs">
            {job.roles.map((r) => (
              <div key={r.title} className="role">
                <Box variant="strong">{r.title}</Box>
                <Box variant="small" display="block" color="text-body-secondary">
                  {r.dates} · {places[job.place].name}
                </Box>
              </div>
            ))}
          </SpaceBetween>
          <ul className="points">
            {job.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {job.image && <img className="job-image" src={job.image.src} alt={job.image.alt} />}
          <SpaceBetween direction="horizontal" size="xs">
            {job.tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </SpaceBetween>
        </SpaceBetween>
      </Container>
    </div>
  );
}

// Everything that can drive the window: jobs, then schools.
const stops = [...jobs, ...education.map((e, i) => ({ ...e, id: `edu-${i}`, screen: 'notebook' }))];

const SKY_OPTIONS = [{ value: 'live', label: 'Live weather' }, ...KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))];

// TEMPORARY: a button under the window that cycles through every festival.
// Set to false (or delete this block and the button) when done previewing.
const SHOW_FESTIVAL_PREVIEW = true;
const FESTIVAL_PREVIEW = [
  { id: 'christmas', label: 'Christmas', place: 'eastPaloAlto', time: 'day' },
  { id: 'newyear', label: 'New Year', place: 'newYork', time: 'night' },
  { id: 'halloween', label: 'Halloween', place: 'clemson', time: 'night' },
  { id: 'thanksgiving', label: 'Thanksgiving', place: 'greenville', time: 'day' },
  { id: 'july4', label: 'Fourth of July', place: 'seattle', time: 'night' },
  { id: 'diwali', label: 'Diwali', place: 'pune', time: 'night' },
  { id: 'holi', label: 'Holi', place: 'pune', time: 'day' },
  { id: 'ganesh', label: 'Ganesh Chaturthi', place: 'pune', time: 'day' },
  { id: 'sankranti', label: 'Makar Sankranti', place: 'pune', time: 'day' },
  { id: 'independence', label: 'Independence Day (India)', place: 'pune', time: 'day' },
  { id: 'christmas-in', label: 'Christmas in Pune', place: 'pune', time: 'night' },
];

// Optional URL overrides, e.g. ?sky=snow&time=night&motion=1
const params = new URLSearchParams(window.location.search);

export default function App() {
  const [dark, setDark] = useState(prefersDark);
  // motion follows the visitor's system setting; ?sky= / ?time= / ?motion= remain as hidden demo overrides
  const [animate] = useState(() => (params.has('motion') ? params.get('motion') !== '0' : !prefersStill()));
  const [sky] = useState(() => SKY_OPTIONS.find((o) => o.value === params.get('sky')) || SKY_OPTIONS[0]);
  const [time] = useState(() => (['day', 'night', 'golden'].includes(params.get('time')) ? params.get('time') : 'live'));
  // re-render every 20s so the wall clock and golden hour stay current
  const [, setTick] = useState(0);
  const [previewIdx, setPreviewIdx] = useState(-1);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 20000);
    return () => clearInterval(id);
  }, []);
  const weather = useWeather();
  const activeId = useActiveJob();

  useEffect(() => {
    applyMode(dark ? Mode.Dark : Mode.Light);
  }, [dark]);
  const toggleDark = () =>
    setDark((d) => {
      localStorage.setItem('theme', d ? 'light' : 'dark');
      return !d;
    });

  // keep the sticky scene just under the nav, whatever height the nav has
  useEffect(() => {
    const nav = document.querySelector('.top-nav');
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--nav-h', `${nav.offsetHeight}px`));
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  // content renders after load, so honour #job-… links ourselves
  useEffect(() => {
    let id = '';
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch (e) {
      return;
    }
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView();
  }, []);

  const job = stops.find((j) => j.id === activeId) || jobs[0];

  // TEMPORARY festival preview: picks a fitting city and time for each festival
  const preview = SHOW_FESTIVAL_PREVIEW && previewIdx >= 0 ? FESTIVAL_PREVIEW[previewIdx] : null;
  const placeKey = preview?.place ?? job.place;
  const place = places[placeKey];

  const w = weather[placeKey];
  const live = w?.status === 'ok' ? w.data : null;
  const kind = sky.value === 'live' ? live?.kind ?? 'partly' : sky.value;
  const timeMode = preview?.time ?? time;
  const isDay = timeMode === 'live' ? live?.isDay ?? guessIsDay(place) : timeMode !== 'night';
  const golden = timeMode === 'golden' || (timeMode === 'live' && isGoldenHour(live));
  // the city's own calendar date decides which holiday (if any) is decorated
  const offsetSec = live ? live.utcOffset : place.lon * 240;
  const cityNow = new Date(Date.now() + offsetSec * 1000);
  const holidayParam = params.get('holiday');
  const holiday = preview
    ? preview.id
    : holidayParam === 'none'
      ? null
      : HOLIDAYS.includes(holidayParam)
        ? holidayParam
        : getHoliday({ y: cityNow.getUTCFullYear(), m: cityNow.getUTCMonth() + 1, d: cityNow.getUTCDate() }, place.region);
  const localMin = live
    ? localMinutes(live.utcOffset)
    : (new Date().getUTCHours() * 60 + new Date().getUTCMinutes() + place.lon * 4 + 2880) % 1440;

  return (
    <>
      <div className="top-nav">
        <TopNavigation
          identity={{ href: '#', title: profile.name }}
          i18nStrings={{
            overflowMenuTriggerText: 'Menu',
            overflowMenuTitleText: 'Menu',
            overflowMenuBackIconAriaLabel: 'Back',
            overflowMenuDismissIconAriaLabel: 'Close menu',
          }}
          utilities={[
            { type: 'button', text: 'Experience', href: '#experience' },
            { type: 'button', text: 'Education', href: '#education' },
            { type: 'button', text: 'Projects', href: '#projects' },
            { type: 'button', text: 'Contact', href: '#contact' },
            { type: 'button', text: 'GitHub', href: profile.github, external: true },
            { type: 'button', text: 'LinkedIn', href: profile.linkedin, external: true },
            { type: 'button', text: dark ? 'Light mode' : 'Dark mode', onClick: toggleDark },
          ]}
        />
      </div>

      <main className="page">
        <section className="stage" id="experience">
          <div className="stage-scene">
            <Scene
              kind={kind}
              isDay={isDay}
              golden={golden}
              localMin={localMin}
              sunrise={live?.sunrise ?? null}
              sunset={live?.sunset ?? null}
              holiday={holiday}
              skyline={place.skyline}
              screen={job.screen}
              animate={animate}
              label={`Illustration: someone coding at a desk, looking out of a window over ${place.name}`}
            />
            <div className="scene-caption">
              <Box variant="small" color="text-body-secondary">
                {place.name}
              </Box>
              {SHOW_FESTIVAL_PREVIEW && (
                <div className="festival-preview">
                  <Button
                    iconName="angle-right"
                    iconAlign="right"
                    onClick={() => setPreviewIdx((i) => (i + 1 >= FESTIVAL_PREVIEW.length ? -1 : i + 1))}
                  >
                    {preview ? `${preview.label} · next` : 'Preview festivals'}
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="stage-content">
            <div data-job={jobs[0].id} className="intro">
              <Box variant="p" color="text-body-secondary">
                Hello, I am
              </Box>
              <h1 className="name">{profile.name}</h1>
              <Box variant="h2" color="text-status-info">
                {jobs[0].roles[0].title} · {jobs[0].company}
              </Box>
              <SpaceBetween size="s">
                {profile.about.map((p) => (
                  <Box key={p} variant="p" fontSize="heading-s">
                    {p}
                  </Box>
                ))}
              </SpaceBetween>
              <Box margin={{ top: 'l' }}>
                <SpaceBetween direction="horizontal" size="s">
                  <Button variant="primary" href="#experience-list" iconName="angle-down">
                    See my experience
                  </Button>
                  {profile.email && (
                    <Button href={`mailto:${profile.email}`} iconName="envelope">
                      Email me
                    </Button>
                  )}
                </SpaceBetween>
              </Box>
            </div>

            <div id="experience-list">
              <SpaceBetween size="xl">
                <Header variant="h1" description="Scroll through each job to look out over the city where it happened.">
                  Experience
                </Header>
                {jobs.map((j) => (
                  <div key={j.id} data-job={j.id} id={`job-${j.id}`} className="job-anchor">
                    <JobCard job={j} active={j.id === activeId} />
                  </div>
                ))}
                <div id="education" className="job-anchor">
                  <Header variant="h1">Education</Header>
                </div>
                {education.map((e, i) => (
                  <div key={e.school} data-job={`edu-${i}`} className="job-anchor">
                    <div className={`job ${activeId === `edu-${i}` ? 'active' : ''}`}>
                      <Container
                        header={
                          <Header variant="h2" description={e.degree}>
                            {e.school}
                          </Header>
                        }
                      >
                        <SpaceBetween size="xs">
                          <Box variant="small" display="block" color="text-body-secondary">
                            {e.dates} · {places[e.place].name}
                          </Box>
                          <Box variant="p">{e.detail}</Box>
                        </SpaceBetween>
                      </Container>
                    </div>
                  </div>
                ))}
              </SpaceBetween>
            </div>
          </div>
        </section>

        <section className="band" id="projects">
          <Container header={<Header variant="h1">Projects</Header>}>
            <ColumnLayout columns={3} variant="text-grid">
              {projects.map((p) => (
                <SpaceBetween key={p.name} size="xxs">
                  <Box variant="h3">
                    <Link href={p.link} external fontSize="heading-m">
                      {p.name}
                    </Link>
                  </Box>
                  <Box color="text-body-secondary">{p.stack}</Box>
                  <Box variant="p">{p.text}</Box>
                </SpaceBetween>
              ))}
            </ColumnLayout>
          </Container>
        </section>

        <section className="band" id="skills">
          <Container header={<Header variant="h1">Skills</Header>}>
            <KeyValuePairs columns={2} items={skills.map((s) => ({ label: s.label, value: s.value }))} />
          </Container>
        </section>

        <section className="band" id="contact">
          <Container header={<Header variant="h1">Get in touch</Header>}>
            <SpaceBetween size="m">
              <Box variant="p" fontSize="heading-s">
                Happy to talk about design systems, front-end engineering, or anything you saw here.
              </Box>
              <SpaceBetween direction="horizontal" size="s">
                <Button variant="primary" href={profile.linkedin} target="_blank" iconName="external" iconAlign="right">
                  Message me on LinkedIn
                </Button>
                <Button href={profile.github} target="_blank" iconName="external" iconAlign="right">
                  GitHub
                </Button>
                {profile.email && (
                  <Button href={`mailto:${profile.email}`} iconName="envelope">
                    Email
                  </Button>
                )}
              </SpaceBetween>
            </SpaceBetween>
          </Container>
        </section>

        <footer className="footer">
          <Box variant="small" color="text-body-secondary" textAlign="center">
            © {new Date().getFullYear()} {profile.name} · Built with the open-source{' '}
            <Link href="https://cloudscape.design" external variant="primary" fontSize="body-s">
              Cloudscape Design System
            </Link>{' '}
            · Weather data by{' '}
            <Link href="https://open-meteo.com/" external variant="primary" fontSize="body-s">
              Open-Meteo.com
            </Link>
          </Box>
        </footer>
      </main>
    </>
  );
}
