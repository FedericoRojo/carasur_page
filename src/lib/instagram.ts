import "server-only";

export interface InstagramPost {
  id: string;
  permalink: string;
  /** Foto de la publicación (o la portada, si es un video). */
  imageUrl: string;
  caption: string;
  isVideo: boolean;
}

interface InstagramMedia {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
}

const MEDIA_ENDPOINT = "https://graph.instagram.com/me/media";

/** Las URLs de las fotos que devuelve Instagram vencen: se refrescan cada hora. */
const REVALIDATE_SECONDS = 3600;

/**
 * Últimas publicaciones de la cuenta dueña de `INSTAGRAM_ACCESS_TOKEN`. Sin token, o si
 * Instagram falla (token vencido, límite de llamadas), devuelve una lista vacía: la landing
 * nunca se rompe por el feed, solo muestra el acceso al perfil.
 */
export async function getInstagramPosts(limit = 6): Promise<InstagramPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];

  const url = new URL(MEDIA_ENDPOINT);
  url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink");
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("access_token", token);

  try {
    const response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!response.ok) {
      console.error(`Instagram respondió ${response.status} al pedir las publicaciones.`);
      return [];
    }

    const { data = [] } = (await response.json()) as { data?: InstagramMedia[] };
    return data.flatMap(toPost).slice(0, limit);
  } catch (error) {
    console.error("No se pudieron leer las publicaciones de Instagram.", error);
    return [];
  }
}

function toPost(media: InstagramMedia): InstagramPost[] {
  const isVideo = media.media_type === "VIDEO";
  const imageUrl = isVideo ? media.thumbnail_url : media.media_url;
  if (!imageUrl) return [];

  return [{ id: media.id, permalink: media.permalink, imageUrl, caption: media.caption ?? "", isVideo }];
}
