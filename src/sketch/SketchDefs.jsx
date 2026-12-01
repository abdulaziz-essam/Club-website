/**
 * SketchDefs — shared SVG filters, rendered once at the app root.
 *  - #sk-wobble: displaces pixels with noise so flat 2D canvases and images
 *    look traced by hand (use the .sk-wobble class).
 *  - #sk-chalk-photo: turns a photo into chalk outlines (use .sk-chalk-photo).
 */
export default function SketchDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="sk-wobble" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="noise">
            <animate attributeName="seed" values="3;7;11;5" dur="0.66s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* photo → chalk outlines on a dark board (edge detect + wobble) */}
        <filter id="sk-chalk-photo" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" result="grey" />
          <feConvolveMatrix in="grey" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="edges" />
          <feComponentTransfer in="edges" result="chalk">
            <feFuncR type="gamma" amplitude="4" exponent="0.8" offset="0" />
            <feFuncG type="gamma" amplitude="3.9" exponent="0.8" offset="0" />
            <feFuncB type="gamma" amplitude="3.7" exponent="0.8" offset="0" />
          </feComponentTransfer>
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="noise" />
          <feDisplacementMap in="chalk" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}
