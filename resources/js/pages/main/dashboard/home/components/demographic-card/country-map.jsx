import VectorMap from "@/components/shared/vector-map";
import { useVectorMapTheme } from "@/hooks/use-vector-map-theme";
import { useMemo } from "react";
// Region, marker and tooltip colors come from the theme-aware defaults in
// the shared VectorMap wrapper; highlighted countries use the heat ramp.
export default function CountryMap({ markers, highlightedRegions }) {
  const { colors } = useVectorMapTheme();
  const series = useMemo(
    () =>
      highlightedRegions?.length
        ? {
            regions: [
              {
                attribute: "fill",
                scale: { highlight: colors.heatRamp[0] },
                values: Object.fromEntries(
                  highlightedRegions.map((code) => [code, "highlight"]),
                ),
              },
            ],
          }
        : undefined,
    [colors, highlightedRegions],
  );
  return <VectorMap map="world" markers={markers} series={series} />;
}
