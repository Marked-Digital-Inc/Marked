// The drawing half of the hero globe (components/scroll-globe.tsx), loaded on
// demand so the map maths and coastline data stay out of the initial bundle.

import { geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import landTopo from "world-atlas/land-110m.json";

const GLOBE_GREEN = "31, 168, 95"; // brand accent #1FA85F as rgb triple
const TILT = 18; // northward tilt, degrees

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = landTopo as any;

export function createGlobe(wrap: HTMLElement, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const land = feature(topo, topo.objects.land);
  const graticule = geoGraticule10();
  const sphere = { type: "Sphere" } as const;
  const projection = geoOrthographic().clipAngle(90).precision(0.4);
  const path = geoPath(projection, ctx);

  let size = 0;
  let dpr = 1;
  const draw = () => {
    projection.rotate([window.scrollY * 0.15, -TILT]);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);
    // faint sphere fill so the front hemisphere reads as a solid earth
    ctx.beginPath();
    path(sphere);
    ctx.fillStyle = `rgba(${GLOBE_GREEN}, 0.05)`;
    ctx.fill();
    // graticule (meridians + parallels)
    ctx.beginPath();
    path(graticule);
    ctx.strokeStyle = `rgba(${GLOBE_GREEN}, 0.2)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    // continents
    ctx.beginPath();
    path(land);
    ctx.fillStyle = `rgba(${GLOBE_GREEN}, 0.13)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${GLOBE_GREEN}, 0.85)`;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    // crisp silhouette
    ctx.beginPath();
    path(sphere);
    ctx.strokeStyle = `rgba(${GLOBE_GREEN}, 0.9)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  };

  const resize = () => {
    size = wrap.clientWidth;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    projection.scale(size / 2 - 2).translate([size / 2, size / 2]);
    draw();
  };

  return { draw, resize };
}
