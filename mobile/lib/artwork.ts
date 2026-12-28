import { Image } from 'expo-image';

export type ArtworkSource = { uri: string; cacheKey: string };

// One instance per signed-in listener. Expo owns the disk cache. Keep only the
// most recent prefetch promise so the destination can join a pending load.
export class ArtworkCache {
  constructor(private readonly sign: (key: string) => Promise<string>) {}

  private visible = new Map<string, ArtworkSource>();
  private loading = new Map<string, Promise<ArtworkSource>>();
  private next?: { asset: string; image: Promise<ArtworkSource> };

  remember(source: ArtworkSource) {
    this.visible.delete(source.cacheKey);
    this.visible.set(source.cacheKey, source);
    if (this.visible.size > 12) this.visible.delete(this.visible.keys().next().value!);
  }

  peek(asset: string) {
    return this.visible.get(asset);
  }

  async resolve(asset: string, renew = false): Promise<ArtworkSource> {
    if (renew) {
      if (this.next?.asset === asset) this.next = undefined;
      this.visible.delete(asset);
      return { uri: await this.sign(asset), cacheKey: asset };
    }
    const current = this.peek(asset) ?? this.loading.get(asset);
    if (current) return current;
    const pending = Image.getCachePathAsync(asset)
      .catch(() => null)
      .then(async (path) => ({
        uri: path?.startsWith('/') ? 'file://' + path : path || (await this.sign(asset)),
        cacheKey: asset,
      }))
      .finally(() => this.loading.delete(asset));
    this.loading.set(asset, pending);
    return pending;
  }

  warm(asset: string) {
    if (this.peek(asset) || this.next?.asset === asset) return;
    const image = this.resolve(asset).then(async (source) => {
      await Image.loadAsync(source, { maxWidth: 1280, maxHeight: 1920 });
      this.remember(source);
      return source;
    });
    this.next = { asset, image };
    const clear = () => {
      if (this.next?.image === image) this.next = undefined;
    };
    image.then(clear, clear);
  }

  scene(asset: string) {
    if (this.next?.asset === asset) return this.next.image.catch(() => this.resolve(asset));
    return this.resolve(asset);
  }
}
