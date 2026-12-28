const { withAppDelegate, withAppBuildGradle, withPodfile } = require('expo/config-plugins');

// SDK 58 starts React Native in SceneDelegate, so RNFirebase's usual
// factory.startReactNative anchor is absent from AppDelegate.
const withFirebaseStartup = (config) =>
  withAppDelegate(config, (mod) => {
    const { contents } = mod.modResults;
    if (!contents.includes('FirebaseApp.configure()')) {
      const anchor = 'let delegate = ReactNativeDelegate()';
      if (!contents.includes(anchor)) throw new Error('Missing Firebase startup anchor');
      mod.modResults.contents = contents.replace(anchor, 'FirebaseApp.configure()\n    ' + anchor);
    }
    // Simulators cannot receive Firebase's silent APNs challenge. Use the
    // SDK's fictional-number flow only for debug builds on the simulator.
    const flag = 'Auth.auth().settings?.isAppVerificationDisabledForTesting = true';
    if (!mod.modResults.contents.includes(flag)) {
      mod.modResults.contents =
        'import FirebaseAuth\n' +
        mod.modResults.contents.replace(
          'FirebaseApp.configure()',
          `FirebaseApp.configure()
    #if DEBUG && targetEnvironment(simulator)
    ${flag}
    #endif`
        );
    }
    return mod;
  });

// Use CocoaPods for the static React Native target. Static frameworks
// expose FirebaseAuth's generated Swift header to RNFBAuth.
const withFirebaseIos = (config) =>
  withPodfile(withFirebaseStartup(config), (mod) => {
    if (!mod.modResults.contents.includes('$RNFirebaseDisableSPM')) {
      mod.modResults.contents =
        '$RNFirebaseDisableSPM = true\n$RNFirebaseAsStaticFramework = true\nuse_frameworks! :linkage => :static\n' + mod.modResults.contents;
    }
    return mod;
  });

// Android Gradle's default debug keystore is unique to the developer.
// The Expo template ships the same debug key to every project.
module.exports = (config) =>
  withAppBuildGradle(withFirebaseIos(config), (mod) => {
    mod.modResults.contents = mod.modResults.contents.replace(
      "storeFile file('debug.keystore')",
      "storeFile new File(System.getProperty('user.home'), '.android/debug.keystore')"
    );
    return mod;
  });
