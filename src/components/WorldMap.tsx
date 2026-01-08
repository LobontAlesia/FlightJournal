import * as d3 from "d3";
import { useRef, useEffect } from 'react'
import type { FeatureCollection } from "geojson";

type Flight = {
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
};

type Props = {
  width: number;
  height: number;
  worldData: FeatureCollection;
  focusData?: FeatureCollection;
  zoom?: number;
  flights: Flight[];
};

export default function WorldMap({ width, height, worldData, focusData, zoom = 1, flights }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const gRef = useRef<SVGGElement | null>(null)

  let projection = d3.geoMercator();

  const computeExtent = (z: number) => {
    if (z <= 1) return [[20, 20], [width - 20, height - 20]] as [[number, number], [number, number]];
    const halfW = width / 2;
    const halfH = height / 2;
    const spanW = halfW / z;
    const spanH = halfH / z;
    return [[halfW - spanW + 20, halfH - spanH + 20], [halfW + spanW - 20, halfH + spanH - 20]] as [[number, number], [number, number]];
  };

  if (flights && flights.length > 0) {
    const coords: [number, number][] = [];
    for (const f of flights) {
      coords.push([f.fromLng, f.fromLat]);
      coords.push([f.toLng, f.toLat]);
    }

    const multiPoint = {
      type: 'Feature',
      geometry: { type: 'MultiPoint', coordinates: coords },
      properties: {},
    } as any;

    projection = projection.fitExtent(computeExtent(zoom), multiPoint as any);
  } else if (focusData) {
    projection = projection.fitExtent(computeExtent(zoom), focusData);
  } else {
    projection = projection.scale(width / 2 / Math.PI).translate([width / 2, height / 2]);
  }

  const geoPath = d3.geoPath().projection(projection);

  useEffect(() => {
    const svg = d3.select(svgRef.current as any)
    const g = d3.select(gRef.current as any)
    if (!svg.node() || !g.node()) return

    if (svgRef.current) svgRef.current.style.touchAction = 'none'

    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 8])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString())
      })

    svg.call(zoomBehavior as any)

    return () => {
      svg.on('.zoom', null)
    }
  }, [])

  return (
    <svg ref={svgRef} width={width} height={height}>
      <defs>
        <linearGradient id="lineGrad" x1="0" x2="1">
          <stop offset="0%" stopColor="#ff7a18" />
          <stop offset="50%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#ff7a18" />
        </linearGradient>

        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <marker id="arrow" viewBox="0 0 4 4" refX="3" refY="2" markerWidth="3" markerHeight="3" orient="auto" markerUnits="strokeWidth">
          <path d="M0 0 L4 2 L0 4 z" fill="#ffd166" />
        </marker>
      </defs>
      <g ref={gRef}>
        {worldData.features.map((feature, i) => (
          <path
            key={i}
            d={geoPath(feature) ?? undefined}
            fill="#2c2c2c"
            stroke="#555"
            strokeWidth={0.5}
          />
        ))}

        {flights.map((f, i) => {
          const path = geoPath({
            type: "LineString",
            coordinates: [
              [f.fromLng, f.fromLat],
              [f.toLng, f.toLat],
            ],
          });

          return (
            <path
              key={i}
              d={path ?? undefined}
              fill="none"
              className="flight-line"
              stroke="url(#lineGrad)"
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.96}
              filter="url(#glow)"
              markerEnd="url(#arrow)"
            />
          );
        })}
      </g>
    </svg>
  );
}
