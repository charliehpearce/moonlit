// Durations are in milliseconds. Native stack slide timing stays platform-controlled.
export function motionFor(reduced: boolean) {
  const slide = reduced ? 'none' : 'slide_from_right';
  function dissolve(duration: number) {
    return reduced
      ? ({ animation: 'none' } as const)
      : ({ animation: 'fade', animationDuration: duration } as const);
  }
  return {
    reduced,
    slide,
    // A change of view within a story keeps the illustration in place.
    scene(params?: object) {
      const from = params && 'from' in params ? params.from : undefined;
      return from === 'story' || from === 'player'
        ? dissolve(320)
        : ({ animation: slide } as const);
    },
    read: dissolve(220),
    goodnight: dissolve(650),
  } as const;
}
