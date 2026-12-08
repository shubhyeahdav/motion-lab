/** @jsxImportSource @motion-canvas/2d/lib */
import { makeScene2D, Circle, Txt } from '@motion-canvas/2d';
import { createRef, all, easeOutExpo } from '@motion-canvas/core';
// Smoke test: a dot opens into a ring while a word rises. Explainer lane for YouTube long-form.
export default makeScene2D(function* (view) {
  view.fill('#060C18');
  const ring = createRef(), word = createRef();
  view.add(<Circle ref={ring} size={20} stroke={'#6E9BFF'} lineWidth={10} />);
  view.add(<Txt ref={word} y={300} fill={'#fff'} fontFamily={'Inter'} fontWeight={900} fontSize={90} opacity={0} text={'14 questions'} />);
  yield* all(ring().size(560, 1, easeOutExpo), word().opacity(1, 0.6), word().y(260, 0.6, easeOutExpo));
  yield* ring().lineWidth(22, 0.4);
});
