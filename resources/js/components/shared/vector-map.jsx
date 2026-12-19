/* eslint-disable @typescript-eslint/no-explicit-any */
import jsVectorMap from "jsvectormap";
import { useVectorMapTheme } from "@/hooks/use-vector-map-theme";
import { useEffect, useId, useMemo, useRef } from "react";
if (typeof window !== "undefined") {
  window.jsVectorMap = jsVectorMap;
}
import "jsvectormap/dist/maps/world.js";
export function VectorMap({
  map = "world",
  containerStyle,
  containerClassName,
  backgroundColor = "transparent",
  draggable = true,
  zoomOnScroll = false,
  zoomOnScrollSpeed,
  zoomMax = 12,
  zoomMin = 1,
  zoomAnimate = true,
  zoomStep = 1.5,
  zoomButtons = false,
  markers,
  markerStyle,
  markersSelectable,
  markersSelectableOne,
  selectedMarkers,
  regionStyle,
  regionLabelStyle,
  regionsSelectable,
  regionsSelectableOne,
  selectedRegions,
  labels,
  lines,
  lineStyle,
  series,
  visualizeData,
  focusOn,
  onLoaded,
  onRegionClick,
  onMarkerClick,
  onRegionSelected,
  onMarkerSelected,
  onRegionTipShow,
  onMarkerTipShow,
  onRegionTooltipShow,
  onMarkerTooltipShow,
  onViewportChange,
  onDestroyed,
  mapRef,
  style,
  className,
}) {
  const ref = useRef(null);
  const tooltipClass = `vm-tooltip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const theme = useVectorMapTheme();
  // Options are serialized so inline object literals from callers don't tear
  // the map down on every render. Pass JSON-serializable values only.
  const configKey = useMemo(
    () =>
      JSON.stringify({
        backgroundColor,
        draggable,
        zoomOnScroll,
        zoomOnScrollSpeed,
        zoomMax,
        zoomMin,
        zoomAnimate,
        zoomStep,
        zoomButtons,
        markers,
        markerStyle: markerStyle ?? theme.markerStyle,
        markersSelectable,
        markersSelectableOne,
        selectedMarkers,
        regionStyle: regionStyle ?? theme.regionStyle,
        regionLabelStyle,
        regionsSelectable,
        regionsSelectableOne,
        selectedRegions,
        labels,
        lines,
        lineStyle,
        series,
        visualizeData,
        focusOn,
      }),
    [
      backgroundColor,
      draggable,
      zoomOnScroll,
      zoomOnScrollSpeed,
      zoomMax,
      zoomMin,
      zoomAnimate,
      zoomStep,
      zoomButtons,
      markers,
      markerStyle,
      markersSelectable,
      markersSelectableOne,
      selectedMarkers,
      regionStyle,
      regionLabelStyle,
      regionsSelectable,
      regionsSelectableOne,
      selectedRegions,
      labels,
      lines,
      lineStyle,
      series,
      visualizeData,
      focusOn,
      theme,
    ],
  );
  // Latest callbacks, so handler identity changes never rebuild the map.
  const handlers = {
    onLoaded,
    onRegionClick,
    onMarkerClick,
    onRegionSelected,
    onMarkerSelected,
    onRegionTipShow,
    onMarkerTipShow,
    onRegionTooltipShow,
    onMarkerTooltipShow,
    onViewportChange,
    onDestroyed,
  };
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.innerHTML = "";
    const config = JSON.parse(configKey);
    let mapName = "world";
    if (typeof map === "string") {
      if (map === "world" || map === "worldMill" || map === "worldMerc") {
        mapName = "world";
      } else if (map === "usAea" || map === "us_aea" || map === "us_aea_en") {
        mapName = "us_aea_en";
      } else {
        mapName = map;
      }
    } else if (map && typeof map === "object") {
      const mapObj = map;
      if (mapObj.name) {
        mapName = mapObj.name;
      }
      const mapData = mapObj.content || map;
      const existingMap = jsVectorMap.maps?.[mapName];
      if (!existingMap?.paths) {
        jsVectorMap.addMap(mapName, mapData);
      }
    }
    const normalizedMarkers = config.markers?.map((marker) => {
      const coords = marker.coords || marker.latLng || [0, 0];
      let itemStyle = marker.style;
      if (
        itemStyle &&
        typeof itemStyle === "object" &&
        !("initial" in itemStyle)
      ) {
        const { borderWidth, borderColor, ...rest } = itemStyle;
        itemStyle = {
          initial: {
            ...rest,
            ...(borderWidth !== undefined ? { strokeWidth: borderWidth } : {}),
            ...(borderColor !== undefined ? { stroke: borderColor } : {}),
          },
        };
      }
      return {
        ...marker,
        coords,
        style: itemStyle,
      };
    });
    const h = () => handlersRef.current;
    let mapInstance = null;
    try {
      mapInstance = new jsVectorMap({
        selector: node,
        map: mapName,
        backgroundColor: config.backgroundColor,
        draggable: config.draggable,
        zoomButtons: config.zoomButtons,
        zoomOnScroll: config.zoomOnScroll,
        ...(config.zoomOnScrollSpeed !== undefined
          ? { zoomOnScrollSpeed: config.zoomOnScrollSpeed }
          : {}),
        zoomMax: config.zoomMax,
        zoomMin: config.zoomMin,
        zoomAnimate: config.zoomAnimate,
        zoomStep: config.zoomStep,
        ...(config.markers ? { markers: normalizedMarkers } : {}),
        markerStyle: config.markerStyle,
        markersSelectable:
          config.markersSelectable ??
          Boolean(config.selectedMarkers && config.selectedMarkers.length > 0),
        ...(config.markersSelectableOne !== undefined
          ? { markersSelectableOne: config.markersSelectableOne }
          : {}),
        ...(config.selectedMarkers
          ? { selectedMarkers: config.selectedMarkers }
          : {}),
        regionStyle: config.regionStyle,
        ...(config.regionLabelStyle
          ? { regionLabelStyle: config.regionLabelStyle }
          : {}),
        regionsSelectable:
          config.regionsSelectable ??
          Boolean(config.selectedRegions && config.selectedRegions.length > 0),
        ...(config.regionsSelectableOne !== undefined
          ? { regionsSelectableOne: config.regionsSelectableOne }
          : {}),
        ...(config.selectedRegions
          ? { selectedRegions: config.selectedRegions }
          : {}),
        ...(config.labels ? { labels: config.labels } : {}),
        ...(config.lines ? { lines: config.lines } : {}),
        ...(config.lineStyle ? { lineStyle: config.lineStyle } : {}),
        ...(config.series ? { series: config.series } : {}),
        ...(config.visualizeData
          ? { visualizeData: config.visualizeData }
          : {}),
        ...(config.focusOn ? { focusOn: config.focusOn } : {}),
        onLoaded: (m) => h().onLoaded?.(m),
        onRegionClick: (e, code) => h().onRegionClick?.(e, code),
        onMarkerClick: (e, index) => h().onMarkerClick?.(e, index),
        onRegionSelected: (code, isSelected, selected) =>
          h().onRegionSelected?.(code, isSelected, selected),
        onMarkerSelected: (index, isSelected, selected) =>
          h().onMarkerSelected?.(index, isSelected, selected),
        onRegionTooltipShow: (event, tooltip, code) => {
          const cur = h();
          if (cur.onRegionTooltipShow) {
            cur.onRegionTooltipShow(event, tooltip, code);
          } else {
            cur.onRegionTipShow?.(event, tooltip, code);
          }
        },
        onMarkerTooltipShow: (event, tooltip, index) => {
          const cur = h();
          if (cur.onMarkerTooltipShow) {
            cur.onMarkerTooltipShow(event, tooltip, index);
          } else {
            cur.onMarkerTipShow?.(event, tooltip, Number(index));
          }
        },
        onViewportChange: (scale, x, y) => h().onViewportChange?.(scale, x, y),
        onDestroyed: () => h().onDestroyed?.(),
      });
      // The tooltip lives on document.body; tag it so the scoped <style>
      // below can theme it.
      mapInstance._tooltip?._tooltip?.classList.add(tooltipClass);
      // Compatibility helpers for custom zoom buttons
      if (typeof mapInstance.setScale !== "function") {
        mapInstance.setScale = function (
          scale,
          anchorX,
          anchorY,
          isCentered,
          animate,
        ) {
          if (typeof this._setScale === "function") {
            this._setScale(scale, anchorX, anchorY, isCentered, animate);
          }
        };
      }
      if (!Object.prototype.hasOwnProperty.call(mapInstance, "width")) {
        Object.defineProperty(mapInstance, "width", {
          get() {
            return this._width ?? node?.clientWidth ?? 0;
          },
          configurable: true,
        });
      }
      if (!Object.prototype.hasOwnProperty.call(mapInstance, "height")) {
        Object.defineProperty(mapInstance, "height", {
          get() {
            return this._height ?? node?.clientHeight ?? 0;
          },
          configurable: true,
        });
      }
      if (mapRef) {
        mapRef.current = mapInstance;
      }
    } catch (err) {
      console.error("Failed to initialize jsVectorMap:", err);
    }
    return () => {
      if (mapRef) {
        mapRef.current = null;
      }
      if (mapInstance) {
        try {
          mapInstance.destroy();
        } catch {
          // ignore
        }
      }
      if (node) {
        node.innerHTML = "";
      }
    };
  }, [map, configKey, mapRef, tooltipClass]);
  const combinedClassName = [containerClassName, className]
    .filter(Boolean)
    .join(" ");
  const { colors } = theme;
  return (
    <>
      <style>{`
        .${tooltipClass} {
          position: absolute;
          display: none;
          z-index: 99999;
          pointer-events: none;
          white-space: nowrap;
          padding: 4px 8px;
          border-radius: 8px;
          font: 500 12px/16px Outfit, sans-serif;
          color: ${colors.tooltipText};
          background: ${colors.tooltipBg};
          box-shadow: 0 4px 8px -2px rgba(16, 24, 40, 0.1);
        }
        .${tooltipClass}.active {
          display: block;
        }
      `}</style>
      <div
        ref={ref}
        className={combinedClassName || undefined}
        style={{ width: "100%", height: "100%", ...containerStyle, ...style }}
      />
    </>
  );
}
export default VectorMap;
