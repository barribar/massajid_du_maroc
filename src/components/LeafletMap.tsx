'use client';

import React, { useEffect, useRef } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { Coordinates, extractIframeSrc, getGoogleMapsUrl } from '@/lib/geo';
import { useLanguage } from './LanguageProvider';

interface LeafletMapProps {
  coords: Coordinates | null;
  title: string;
  subtitle?: string;
  positionUrl?: string | null;
  iframeHtml?: string | null;
  heightClass?: string;
}

export function LeafletMap({
  coords,
  title,
  subtitle,
  positionUrl,
  iframeHtml,
  heightClass = 'h-80 sm:h-96',
}: LeafletMapProps) {
  const { t } = useLanguage();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);

  const googleMapsHref = getGoogleMapsUrl(positionUrl, coords);
  const fallbackIframeSrc = extractIframeSrc(iframeHtml);

  useEffect(() => {
    if (!coords || !mapContainerRef.current) return;

    let isMounted = true;
    let mapRef: { remove: () => void } | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      if (!isMounted || !mapContainerRef.current) return;

      // Clear any prior instance
      if (mapInstanceRef.current) {
        try {
          (mapInstanceRef.current as { remove: () => void }).remove();
        } catch {}
      }

      const map = L.map(mapContainerRef.current, {
        center: [coords.lat, coords.lng],
        zoom: 16,
        scrollWheelZoom: false,
      });

      mapInstanceRef.current = map;
      mapRef = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const markerIcon = L.divIcon({
        className: 'massajid-pin',
        html: `<div style="width:32px;height:32px;border-radius:9999px;background:#0b4f3e;border:3px solid #d7ad5c;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700;">✦</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([coords.lat, coords.lng], { icon: markerIcon }).addTo(map);
      const safeTitle = title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeSubtitle = subtitle ? subtitle.replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';
      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;min-width:160px;">
          <strong style="color:#0b4f3e;font-size:13px;">${safeTitle}</strong>
          ${safeSubtitle ? `<div style="color:#5a6662;font-size:11px;margin-top:2px;">${safeSubtitle}</div>` : ''}
          <div style="color:#b8862d;font-size:11px;margin-top:4px;">${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}</div>
        </div>`
      );
    })();

    return () => {
      isMounted = false;
      if (mapRef) {
        try {
          mapRef.remove();
        } catch {}
      }
      mapInstanceRef.current = null;
    };
  }, [coords, title, subtitle]);

  return (
    <div className="space-y-3">
      {coords ? (
        <div
          ref={mapContainerRef}
          className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-[#b8862d]/40 shadow-sm bg-[#e5dfd3]/40`}
        />
      ) : fallbackIframeSrc ? (
        <div
          className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-[#b8862d]/40 shadow-sm bg-[#e5dfd3]/40`}
        >
          <iframe
            src={fallbackIframeSrc}
            title={title}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        </div>
      ) : (
        <div className="w-full h-48 rounded-2xl border border-dashed border-[#e5dfd3] bg-[#faf7f2] flex flex-col items-center justify-center text-sm text-[#5a6662] gap-2">
          <MapPin className="w-5 h-5 text-[#b8862d]" />
          <span>{t.common.notFound}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {coords && (
          <span className="text-xs text-[#5a6662] inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#b8862d]" />
            <span>
              {t.details.coordinates}: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </span>
          </span>
        )}
        <a
          href={googleMapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b4f3e] hover:bg-[#146c55] text-white text-sm font-medium transition-colors shadow-xs"
        >
          <ExternalLink className="w-4 h-4 text-[#d7ad5c]" />
          <span>{t.details.openInGoogleMaps}</span>
        </a>
      </div>
    </div>
  );
}
