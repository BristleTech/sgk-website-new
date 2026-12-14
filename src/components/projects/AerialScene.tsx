/**
 * AERIAL SCENE (Server Component): the illustrated "drone view" of a layout,
 * with every plot drawn in its status colour.
 *
 * Used read-only as the project page hero and preview. The layout explorer
 * reuses <AerialArt> for its background and draws clickable plots itself.
 */

import { aerialArtMarkup, PANO_IMAGE_URL } from "@/lib/aerial-art";
import { makeProjection, SCENE_H, SCENE_PLOT_COLOURS, SCENE_W, scenePoints } from "@/lib/aerial-geometry";
import { plotPolygon } from "@/lib/layout-geometry";
import type { PublicPlot } from "@/types/content";

/** Background only (sky, land, roads, park). Put it inside an <svg viewBox="0 0 2400 1000">. */
export function AerialArt({ projectId, plotCount, uid = "px" }: { projectId: string; plotCount: number; uid?: string }) {
  if (PANO_IMAGE_URL) {
    return <image href={PANO_IMAGE_URL} width={SCENE_W} height={SCENE_H} preserveAspectRatio="xMidYMid slice" aria-hidden="true" />;
  }
  const P = makeProjection(plotCount);
  // Safe: the markup is generated from numbers only (see lib/aerial-art.ts).
  return <g aria-hidden="true" dangerouslySetInnerHTML={{ __html: aerialArtMarkup(projectId, P, uid) }} />;
}

type Props = {
  projectId: string;
  name: string;
  plots: PublicPlot[];
  uid: string;
  /** "hero" fills a wide banner; "preview" frames the plots in a 16:10 box. */
  framing: "hero" | "preview";
  className?: string;
};

export function AerialScene({ projectId, name, plots, uid, framing, className }: Props) {
  const P = makeProjection(plots.length);
  // The preview crops to the plots (they sit left of centre because the park is on the right).
  const viewBox = framing === "preview" ? "300 0 1600 1000" : `0 0 ${SCENE_W} ${SCENE_H}`;
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${name} aerial view with plots coloured by status`} className={className}>
      <AerialArt projectId={projectId} plotCount={plots.length} uid={uid} />
      {plots.map((p, i) => (
        <polygon
          key={p.no}
          points={scenePoints(P.poly(plotPolygon(i)))}
          fill={SCENE_PLOT_COLOURS[p.status][0]}
          fillOpacity=".85"
          stroke="#fff"
          strokeWidth="2.5"
        />
      ))}
    </svg>
  );
}
