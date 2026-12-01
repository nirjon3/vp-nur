/** Parse `?t=32s` / `&t=32` timestamps and build a clean YouTube embed URL. */
export function getYoutubeEmbedUrl(
  youtubeId: string,
  videoUrl?: string,
  autoplay = false,
): string {
  const params = new URLSearchParams({ rel: "0" });
  if (autoplay) params.set("autoplay", "1");
  if (videoUrl) {
    const match = videoUrl.match(/[?&]t=(\d+)/);
    if (match?.[1]) {
      params.set("start", match[1]);
    }
  }
  return `https://www.youtube.com/embed/${youtubeId}?${params.toString()}`;
}
