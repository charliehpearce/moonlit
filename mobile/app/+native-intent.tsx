// The Firebase iOS SDK consumes the reCAPTCHA result in its scene delegate.
// Don't route the callback (which contains a token) or remount the sign-in form.
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (/^(?:[\w+.-]+:)?\/*firebaseauth\/link(?:[/?#]|$)/i.test(path)) {
    return initial ? '/' : null;
  }
  return path;
}
