import * as Notifications from 'expo-notifications';
const identifier = 'moonlit-bedtime';
let queue = Promise.resolve(true);
export function scheduleNudge(enabled: boolean, prompt = true) {
  queue = queue.catch(() => false).then(() => apply(enabled, prompt));
  return queue;
}
async function apply(enabled: boolean, prompt: boolean) {
  await Notifications.cancelScheduledNotificationAsync(identifier);
  if (!enabled) return true;
  if (
    !(
      await (prompt ? Notifications.requestPermissionsAsync() : Notifications.getPermissionsAsync())
    ).granted
  )
    return false;
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { title: 'Moonlit', body: 'Time for a bedtime story.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 22, minute: 30 },
  });
  return true;
}
