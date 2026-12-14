import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { A2 } from './films/A2.jsx';
import TL from './films/a2.timeline.json';
import { COURT_DURATION, Court } from './addeity/films/court.jsx';
import { DEC31_DURATION, Dec31 } from './addeity/films/dec31.jsx';
import { SAAS_DURATION, SaasIntro } from './addeity/films/saas.jsx';
import { READS_DURATION, Reads } from './addeity/films/reads.jsx';
import { LAUNCH_DURATION, Launch } from './addeity/films/launch.jsx';
import { TOWN_DURATION, Town } from './addeity/films/town.jsx';

const Root = () => (
  <>
    <Composition id="A2" component={A2} durationInFrames={TL.frames} fps={TL.fps} width={1080} height={1920} />
    {/* Addeity films (src/addeity): run their soundtrack scripts in audio/addeity first */}
    <Composition id="Court" component={Court} durationInFrames={COURT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Dec31" component={Dec31} durationInFrames={DEC31_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Saas" component={SaasIntro} durationInFrames={SAAS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Reads" component={Reads} durationInFrames={READS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Launch" component={Launch} durationInFrames={LAUNCH_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Town" component={Town} durationInFrames={TOWN_DURATION} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
