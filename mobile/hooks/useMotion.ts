import { motionFor } from '../lib/motion';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let pending = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      pending = false;
      setReduced(value);
    });
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (pending) setReduced(value);
      })
      .catch(() => {});
    return () => {
      pending = false;
      subscription.remove();
    };
  }, []);
  return motionFor(reduced);
}
