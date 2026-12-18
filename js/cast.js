/*
  TV casting for the major platforms.

  1. Google Cast SDK  -> Chromecast, Google TV, Android TV, TVs with Chromecast built in.
  2. Remote Playback  -> Chrome/Edge fallback, plus some built-in TV browsers.
  3. AirPlay          -> Apple TV, and Samsung/LG sets that support AirPlay 2.

  Samsung and LG do not speak Google Cast, so for those the page points the
  viewer at the TV browser instead of failing silently.
*/

const SDK_URL = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
let sdkPromise = null;

function loadCastSdk() {
  if (window.cast && window.cast.framework) return Promise.resolve(true);
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve) => {
    window.__onGCastApiAvailable = (available) => resolve(Boolean(available));

    const script = document.createElement('script');
    script.src = SDK_URL;
    script.onerror = () => resolve(false);
    document.head.appendChild(script);

    setTimeout(() => resolve(Boolean(window.cast && window.cast.framework)), 7000);
  });

  return sdkPromise;
}

function guessMime(url) {
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.webm')) return 'video/webm';
  if (clean.endsWith('.ogv') || clean.endsWith('.ogg')) return 'video/ogg';
  if (clean.endsWith('.m4v')) return 'video/x-m4v';
  return 'video/mp4';
}

export function createCaster(video, notify) {
  let context = null;

  async function ensureContext() {
    if (context) return true;

    const ready = await loadCastSdk();
    if (!ready) return false;

    const cast = window.cast;
    context = cast.framework.CastContext.getInstance();
    context.setOptions({
      receiverApplicationId: cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
      autoJoinPolicy: cast.AutoJoinPolicy.ORIGIN_SCOPED,
      language: 'en-US'
    });

    context.addEventListener(
      cast.framework.CastContextEventType.SESSION_STATE_CHANGED,
      (event) => {
        if (event.sessionState === cast.framework.SessionState.SESSION_STARTED) {
          notify('Connected to TV');
        }
        if (event.sessionState === cast.framework.SessionState.SESSION_ENDED) {
          notify('Disconnected from TV');
        }
      }
    );

    return true;
  }

  async function castWithSdk() {
    const ready = await ensureContext();
    if (!ready) return false;

    const cast = window.cast;
    const src = video.currentSrc || video.src;
    if (!src) return false;

    try {
      const session = await context.requestSession();

      const mediaInfo = new cast.media.MediaInfo(src, guessMime(src));
      mediaInfo.streamType = cast.media.StreamType.BUFFERED;

      const metadata = new cast.media.GenericMediaMetadata();
      metadata.title = document.getElementById('playerTitle').textContent;
      mediaInfo.metadata = metadata;

      const request = new cast.media.LoadRequest(mediaInfo);
      request.currentTime = video.currentTime || 0;
      request.autoplay = true;

      await session.loadMedia(request);
      video.pause();
      notify('Playing on TV');
      return true;
    } catch (err) {
      return false;
    }
  }

  async function castWithRemotePlayback() {
    if (!video.remote) return false;
    try {
      await video.remote.prompt();
      return true;
    } catch (err) {
      return false;
    }
  }

  function castWithAirPlay() {
    if (typeof video.webkitShowPlaybackTargetPicker !== 'function') return false;
    video.webkitShowPlaybackTargetPicker();
    return true;
  }

  async function castCurrent() {
    if (await castWithSdk()) return;
    if (await castWithRemotePlayback()) return;
    if (castWithAirPlay()) return;

    notify('No TV found. On Samsung or LG, open this page in the TV browser.');
  }

  return { castCurrent };
}
