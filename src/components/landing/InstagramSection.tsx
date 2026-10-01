import Image from "next/image";

import { Icon } from "@/components/ui/Icon";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteConfig } from "@/config/site";
import { getInstagramPosts, type InstagramPost } from "@/lib/instagram";

const { handle, url: profileUrl } = siteConfig.instagram;

/** Últimas obras publicadas en Instagram. Sin feed disponible, queda solo el acceso al perfil. */
export async function InstagramSection() {
  const posts = await getInstagramPosts();

  return (
    <section id="obras" className="bg-surface-container-lowest border-y border-outline-variant/60 scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader eyebrow="Nuestras obras" title="Seguinos en Instagram" />
          <ProfileLink />
        </div>

        {posts.length > 0 ? <PostGrid posts={posts} /> : <ProfileCallout />}
      </div>
    </section>
  );
}

function PostGrid({ posts }: { posts: InstagramPost[] }) {
  return (
    <ul className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
      {posts.map((post) => (
        <li key={post.id}>
          <a
            href={post.permalink}
            target="_blank"
            rel="noopener"
            className="group relative block aspect-square overflow-hidden rounded-xl bg-surface-container"
          >
            {/* Las fotos vienen del CDN de Instagram con URLs que vencen: se muestran tal cual, sin optimizar. */}
            <Image
              src={post.imageUrl}
              alt={post.caption || `Publicación de @${handle}`}
              fill
              unoptimized
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {post.isVideo && (
              <Icon name="play_circle" className="absolute top-3 right-3 text-2xl text-surface-container-lowest drop-shadow" />
            )}
            {post.caption && (
              <span className="absolute inset-0 flex items-end bg-linear-to-t from-ink/80 via-ink/20 to-transparent p-4 text-xs text-surface-container-lowest opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="line-clamp-3">{post.caption}</span>
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

function ProfileLink() {
  return (
    <a
      href={profileUrl}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-2 font-label-caps text-label-caps uppercase text-primary-strong hover:text-primary-hover transition-colors"
    >
      <InstagramIcon className="w-5 h-5" />@{handle}
      <Icon name="arrow_outward" className="text-lg" />
    </a>
  );
}

/** Reemplaza al feed cuando no hay token o Instagram no respondió. */
function ProfileCallout() {
  return (
    <a
      href={profileUrl}
      target="_blank"
      rel="noopener"
      className="group flex flex-col sm:flex-row items-center gap-6 rounded-xl border border-outline-variant/60 bg-background p-8 transition-colors hover:border-primary"
    >
      <span className="w-16 h-16 shrink-0 rounded-2xl bg-primary text-surface-container-lowest flex items-center justify-center">
        <InstagramIcon className="w-8 h-8" />
      </span>
      <div className="flex-1 text-center sm:text-left">
        <p className="font-headline-sm text-xl font-bold text-ink">@{handle}</p>
        <p className="text-sm text-on-surface-variant">
          Mirá nuestras obras terminadas, el proceso de fabricación y cada implantación en su paisaje.
        </p>
      </div>
      <span className="inline-flex items-center gap-2 font-label-caps text-label-caps uppercase text-primary-strong">
        Ver perfil
        <Icon name="arrow_forward" className="text-lg transition-transform group-hover:translate-x-1" />
      </span>
    </a>
  );
}
