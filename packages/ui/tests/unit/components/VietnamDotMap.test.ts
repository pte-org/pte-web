import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { dotMapLayers, VietnamDotMap, type VietnamDotMapPoint } from "../../../src/components/VietnamDotMap";

const point = (key: string, value: number): VietnamDotMapPoint => ({
  key,
  lonLat: [106 + value / 100, 16],
  value,
  label: `${key} · ${value}`,
  title: `${key}: ${value}`,
});
const POINTS = [point("a", 1), point("b", 30), point("c", 5), point("d", 20), point("e", 2)];

describe("dotMapLayers", () => {
  it("draws smallest first and names only the largest few when nothing is chosen", () => {
    const { drawn, named, selected } = dotMapLayers(POINTS, 2, null);

    expect(drawn.map((p) => p.key)).toEqual(["a", "e", "c", "d", "b"]);
    expect(named.map((p) => p.key).sort()).toEqual(["b", "d"]);
    expect(selected).toBeNull();
  });

  it("names a chosen small dot and draws it last", () => {
    const { drawn, named, selected } = dotMapLayers(POINTS, 2, "a");

    expect(selected?.key).toBe("a");
    expect(drawn.at(-1)?.key).toBe("a");
    expect(named.map((p) => p.key)).toContain("a");
  });

  it("ignores a chosen key that is no longer on the map", () => {
    expect(dotMapLayers(POINTS, 2, "gone").selected).toBeNull();
  });
});

describe("VietnamDotMap", () => {
  it("renders every dot as a keyboard-reachable button named by its title", () => {
    const html = renderToStaticMarkup(
      createElement(VietnamDotMap, {
        points: POINTS,
        ariaLabel: "map",
        labels: { sea: "Sea", hoangSa: "HS", truongSa: "TS" },
      }),
    );

    expect(html.match(/role="button"/g)).toHaveLength(POINTS.length);
    expect(html.match(/tabindex="0"/g)).toHaveLength(POINTS.length);
    expect(html).toContain('aria-label="a: 1"');
    expect(html).toContain('aria-pressed="false"');
  });
});
