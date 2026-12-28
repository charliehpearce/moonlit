const { withPodfile } = require('expo/config-plugins');

// Xcode 27 rejects older deployment targets on CocoaPods resource bundles.
const fix = `
    minimum = Gem::Version.new(min_ios_version_supported)
    results = installer.target_installation_results.pod_target_installation_results
    results.values.flat_map(&:resource_bundle_targets).each do |target|
      target.build_configurations.each do |config|
        version = config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if version && Gem::Version.correct?(version) && Gem::Version.new(version) < minimum
          config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = minimum.to_s
        end
      end
    end`;

module.exports = function withIosPodDeploymentTarget(config) {
  return withPodfile(config, (config) => {
    const podfile = config.modResults;
    const hook = 'post_install do |installer|';
    if (!podfile.contents.includes(hook)) {
      throw new Error('Could not find the Expo Podfile post_install hook');
    }
    if (!podfile.contents.includes(fix)) {
      podfile.contents = podfile.contents.replace(hook, hook + fix + '\n');
    }
    return config;
  });
};
