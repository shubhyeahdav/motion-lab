import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { A2 } from './films/A2.jsx';
import TL from './films/a2.timeline.json';
import { D3 } from './films/D3.jsx';
import D3TL from './films/d3.timeline.json';
import { E1 } from './films/E1.jsx';
import E1TL from './films/e1.timeline.json';
import { XRay } from './films/XRay.jsx';
import XTL from './films/xray.timeline.json';
import { LF59Stills, LF59_STILLS } from './films/LF59Stills.jsx';
import { PromoSlateStills, PROMO_STILLS } from './films/PromoSlateStills.jsx';
import { PlaybookStills, PLAYBOOK_STILLS } from './films/PlaybookStills.jsx';
import { OwnSectStills, OWNSECT_STILLS } from './films/OwnSectStills.jsx';
import { COURT_DURATION, Court } from './brand/films/court.jsx';
import { DEC31_DURATION, Dec31 } from './brand/films/dec31.jsx';
import { SAAS_DURATION, SaasIntro } from './brand/films/saas.jsx';
import { READS_DURATION, Reads } from './brand/films/reads.jsx';
import { LAUNCH_DURATION, Launch } from './brand/films/launch.jsx';

const Root = () => (
  <>
    <Composition id="A2" component={A2} durationInFrames={TL.frames} fps={TL.fps} width={1080} height={1920} />
    <Composition id="D3" component={D3} durationInFrames={D3TL.frames} fps={30} width={1080} height={1920} />
    <Composition id="XRay" component={XRay} durationInFrames={XTL.frames} fps={30} width={1080} height={1920} />
    <Composition id="E1" component={E1} durationInFrames={E1TL.frames} fps={30} width={1080} height={1920} />
    {/* long-form 16:9 mock-up stills, one per frame (approval gate) */}
    <Composition id="OwnSectStills" component={OwnSectStills} durationInFrames={OWNSECT_STILLS} fps={30} width={1080} height={1920} />
    <Composition id="PlaybookStills" component={PlaybookStills} durationInFrames={PLAYBOOK_STILLS} fps={30} width={1080} height={1920} />
    <Composition id="PromoSlateStills" component={PromoSlateStills} durationInFrames={PROMO_STILLS} fps={30} width={1080} height={1920} />
    <Composition id="LF59Stills" component={LF59Stills} durationInFrames={LF59_STILLS} fps={30} width={1920} height={1080} />
    {/* Company films (src/brand): run their soundtrack scripts in audio/brand first */}
    <Composition id="Court" component={Court} durationInFrames={COURT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Dec31" component={Dec31} durationInFrames={DEC31_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Saas" component={SaasIntro} durationInFrames={SAAS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Reads" component={Reads} durationInFrames={READS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Launch" component={Launch} durationInFrames={LAUNCH_DURATION} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
