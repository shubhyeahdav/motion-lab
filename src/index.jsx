import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { A2 } from './films/A2.jsx';
import TL from './films/a2.timeline.json';

const Root = () => (
  <>
    <Composition id="A2" component={A2} durationInFrames={TL.frames} fps={TL.fps} width={1080} height={1920} />
  </>
);
registerRoot(Root);
