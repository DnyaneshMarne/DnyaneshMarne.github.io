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
import Select from '@cloudscape-design/components/select';
import SegmentedControl from '@cloudscape-design/components/segmented-control';
import Toggle from '@cloudscape-design/components/toggle';
import StatusIndicator from '@cloudscape-design/components/status-indicator';
import KeyValuePairs from '@cloudscape-design/components/key-value-pairs';

import Scene from './Scene';
import { profile, places, jobs, education, projects, skills } from './data';
import { fetchWeather, KINDS, KIND_LABEL, toF, localTime } from './weather';

const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useWeather() {
  const [byPlace, setByPlace] = useState({});
  useEffect(() => {
    const keys = [...new Set([...jobs.map((j) => j.place), ...education.map((e) => e.place)])];
    keys.forEach((k) => {
      fetchWeather(places[k])
        .then((data) => setByPlace((s) => ({ ...s, [k]: { status: 'ok', data } })))
        .catch(() => setByPlace((s) => ({ ...s, [k]: { status: 'error' } })));
    });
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

function WeatherLine({ placeKey, w }) {
  const place = places[placeKey];
  if (!w) return <StatusIndicator type="loading">Checking the weather in {place.name}</StatusIndicator>;
  if (w.status === 'error') return <StatusIndicator type="warning">Weather for {place.name} is unavailable</StatusIndicator>;
  const d = w.data;
  return (
    <span>
      <strong>{place.name}</strong> · {d.tempC}°C / {toF(d.tempC)}°F · {KIND_LABEL[d.kind]} · {localTime(d.utcOffset)} local
    </span>
  );
}

function WeatherBadge({ w }) {
  if (!w || w.status !== 'ok') return null;
  return (
    <Badge color="grey">
      {w.data.tempC}°C · {KIND_LABEL[w.data.kind]}
    </Badge>
  );
}

function JobCard({ job, w, active }) {
  return (
    <div className={`job ${active ? 'active' : ''}`}>
      <Container
        header={
          <Header variant="h2" description={job.team} actions={<WeatherBadge w={w} />}>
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
const stops = [...jobs, ...education.map((e, i) => ({ ...e, id: `edu-${i}`, screen: 'python' }))];

const SKY_OPTIONS = [{ value: 'live', label: 'Live weather' }, ...KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))];

// Optional URL overrides, e.g. ?sky=snow&time=night&motion=1
const params = new URLSearchParams(window.location.search);

export default function App() {
  const [dark, setDark] = useState(prefersDark);
  const [animate, setAnimate] = useState(() => (params.has('motion') ? params.get('motion') !== '0' : !prefersStill()));
  const [sky, setSky] = useState(() => SKY_OPTIONS.find((o) => o.value === params.get('sky')) || SKY_OPTIONS[0]);
  const [time, setTime] = useState(() => (['day', 'night'].includes(params.get('time')) ? params.get('time') : 'live'));
  const weather = useWeather();
  const activeId = useActiveJob();

  useEffect(() => applyMode(dark ? Mode.Dark : Mode.Light), [dark]);

  // keep the sticky scene just under the nav, whatever height the nav has
  useEffect(() => {
    const nav = document.querySelector('.top-nav');
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--nav-h', `${nav.offsetHeight}px`));
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  // content renders after load, so honour #job-… links ourselves
  useEffect(() => {
    const el = window.location.hash && document.querySelector(window.location.hash);
    if (el) el.scrollIntoView();
  }, []);

  const job = stops.find((j) => j.id === activeId) || jobs[0];
  const w = weather[job.place];
  const live = w?.status === 'ok' ? w.data : null;
  const kind = sky.value === 'live' ? live?.kind ?? 'partly' : sky.value;
  const isDay = time === 'live' ? live?.isDay ?? true : time === 'day';

  return (
    <>
      <div className="top-nav">
        <TopNavigation
          identity={{ href: '#', title: profile.name }}
          utilities={[
            { type: 'button', text: 'Experience', href: '#experience' },
            { type: 'button', text: 'Education', href: '#education' },
            { type: 'button', text: 'Projects', href: '#projects' },
            { type: 'button', text: 'GitHub', href: profile.github, external: true },
            { type: 'button', text: 'LinkedIn', href: profile.linkedin, external: true },
            { type: 'button', text: dark ? 'Light mode' : 'Dark mode', onClick: () => setDark((d) => !d) },
          ]}
        />
      </div>

      <main className="page">
        <section className="stage" id="experience">
          <div className="stage-scene">
            <Scene kind={kind} isDay={isDay} skyline={places[job.place].skyline} screen={job.screen} animate={animate} />
            <div className="scene-caption">
              <WeatherLine placeKey={job.place} w={w} />
              {(sky.value !== 'live' || time !== 'live') && (
                <Box variant="small" display="block" color="text-body-secondary">
                  Previewing {sky.value === 'live' ? 'live weather' : KIND_LABEL[sky.value].toLowerCase()}
                  {time !== 'live' ? ` at ${time}` : ''}.{' '}
                  <Link
                    variant="primary"
                    fontSize="body-s"
                    onFollow={(e) => {
                      e.preventDefault();
                      setSky(SKY_OPTIONS[0]);
                      setTime('live');
                    }}
                    href="#"
                  >
                    Back to live
                  </Link>
                </Box>
              )}
            </div>
            <div className="scene-controls">
              <div className="sky-select">
                <Select
                  selectedOption={sky}
                  onChange={({ detail }) => setSky(detail.selectedOption)}
                  options={SKY_OPTIONS}
                  ariaLabel="Preview weather"
                />
              </div>
              <SegmentedControl
                selectedId={time}
                onChange={({ detail }) => setTime(detail.selectedId)}
                label="Time of day"
                options={[
                  { id: 'live', text: 'Live' },
                  { id: 'day', text: 'Day' },
                  { id: 'night', text: 'Night' },
                ]}
              />
              <Toggle checked={animate} onChange={({ detail }) => setAnimate(detail.checked)}>
                Motion
              </Toggle>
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
              <Box margin={{ top: 'l' }} color="text-body-secondary">
                Outside my window right now: <WeatherLine placeKey={jobs[0].place} w={weather[jobs[0].place]} />
              </Box>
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
                <Header variant="h1" description="Scroll through each job: the view outside the window changes to that city's live weather.">
                  Experience
                </Header>
                {jobs.map((j) => (
                  <div key={j.id} data-job={j.id} id={`job-${j.id}`} className="job-anchor">
                    <JobCard job={j} w={weather[j.place]} active={j.id === activeId} />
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
                          <Header variant="h2" description={e.degree} actions={<WeatherBadge w={weather[e.place]} />}>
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
