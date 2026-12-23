// The photograph behind a selected-work card (homepage) or case tile (About),
// under its dark vignette. next/image rather than a CSS background, so phones
// get a phone-sized file and photos below the fold wait until they're needed.
// The parent must be positioned and clip its overflow.

import Image from "next/image";
import type { WorkItem } from "@/lib/md";

export default function WorkPhoto({ photo, sizes }: { photo: WorkItem["photo"]; sizes: string }) {
  const [center, edge] = photo.vignette;
  return (
    <span className="mk-work-photo" aria-hidden="true">
      <Image src={photo.src} alt="" fill sizes={sizes} style={{ objectFit: "cover", objectPosition: photo.position }} />
      <span
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(75% 65% at 50% 50%, rgba(10,11,10,${center}), rgba(10,11,10,${edge}))`,
        }}
      />
    </span>
  );
}
