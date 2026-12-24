import { Directory, File, Paths } from 'expo-file-system';
import { mediaUrl } from '../api';
import { auth } from '../firebase';

const downloads = new Set<string>();

const audioKey = /^media\/(?:[a-f0-9]{64}\/[A-Za-z0-9_-]+\/)?([a-f0-9]{64}\.mp3)$/;

function directory() {
  const uid = auth.currentUser?.uid;
  const project = auth.app.options.projectId;
  if (!uid || !project) return null;
  // Escape uppercase too. Some devices use a case-insensitive file system.
  const segment = (value: string) =>
    encodeURIComponent(value)
      .replace(/[A-Z~]/g, (char) => '~' + char.charCodeAt(0).toString(16))
      .replaceAll('%', '~p');
  return new Directory(Paths.cache, 'moonlit-' + segment(project), 'user-' + segment(uid));
}

export async function downloadedBytes() {
  const dir = directory();
  if (!dir?.exists) return 0;
  return dir
    .list()
    .reduce(
      (bytes, item) => bytes + (item instanceof File && item.extension === '.mp3' ? item.size : 0),
      0,
    );
}

// Stream immediately. Only publish complete downloads to future player sessions.
async function cache(dir: Directory, file: File, url: string) {
  const id = file.uri;
  if (downloads.has(id)) return;
  downloads.add(id);
  const staging = new File(dir, file.name + '.part');
  try {
    dir.create({ idempotent: true, intermediates: true });
    await File.downloadFileAsync(url, staging, { idempotent: true });
    if (staging.size > 0) staging.move(file);
    else staging.delete();
  } catch {
    if (staging.exists) staging.delete();
  } finally {
    downloads.delete(id);
  }
}

export async function audioSource(key: string) {
  const dir = directory();
  const filename = audioKey.exec(key)?.[1];
  if (!dir || !filename) throw new Error('Invalid audio source');
  const file = new File(dir, filename);
  if (file.exists) {
    if (file.size > 0) return file.uri;
    file.delete();
  }
  const url = await mediaUrl(key);
  void cache(dir, file, url).catch(() => {
    // Even cache cleanup can fail under storage pressure. Streaming is independent.
  });
  return url;
}
