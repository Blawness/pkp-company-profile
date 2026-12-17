import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LandToMap } from "@/components/home/LandToMap";
import { SurveyDiagram } from "@/components/home/land-to-map/SurveyDiagram";
import { FLIGHT } from "@/components/home/land-to-map/geometry";
import { storyProgress } from "@/components/home/land-to-map/progress";
import { surveyStages } from "@/lib/data/survey-stages";

describe("LandToMap without JavaScript", () => {
  const html = renderToStaticMarkup(<LandToMap />);

  test("lists all six stages with their text", () => {
    expect(surveyStages).toHaveLength(6);
    for (const stage of surveyStages) {
      expect(html).toContain(stage.term);
      expect(html).toContain(stage.body);
      expect(html).toContain(stage.legend);
    }
  });

  test("gives every stage its own finished diagram", () => {
    expect(html.split('viewBox="0 0 600 560"')).toHaveLength(7);
    expect(html).not.toContain("data-reveal");
  });
});

test("the diagram adds survey elements stage by stage", () => {
  const draw = (stage: number) =>
    renderToStaticMarkup(<SurveyDiagram stage={stage} />);

  expect(draw(1)).not.toContain("stroke-premark");
  expect(draw(2)).toContain("stroke-premark");
  expect(draw(3)).not.toContain(FLIGHT);
  expect(draw(4)).toContain(FLIGHT);
  expect(draw(4)).not.toContain(">T1</text>");
  expect(draw(5)).toContain(">T5</text>");
  expect(draw(5)).not.toContain("Bidang tanah");
  expect(draw(6)).toContain("Bidang tanah");
});

test("the drone keyframes follow the drawn flight path", async () => {
  const css = await Bun.file(
    "components/home/land-to-map/SurveyDiagram.module.css",
  ).text();
  const fly = css.slice(css.indexOf("@keyframes fly"));
  const stops = [...fly.matchAll(/translate\((\d+)px, (\d+)px\)/g)].map(
    ([, x, y]) => [x, y],
  );
  // Titik terakhir adalah keadaan diam `.fly`.
  const end = css.match(/\.fly \{\s*transform: translate\((\d+)px, (\d+)px\)/);
  stops.push([end![1], end![2]]);

  let x = "";
  let y = "";
  const path = [...FLIGHT.matchAll(/([MHV])(\d+)(?: (\d+))?/g)].map(
    ([, command, a, b]) => {
      if (command !== "V") x = a;
      if (command !== "H") y = b ?? a;
      return [x, y];
    },
  );
  expect(stops).toEqual(path);
});

describe("storyProgress", () => {
  test("is 0 before the first title and full after the last", () => {
    expect(storyProgress([900, 1800, 2700], 900)).toBe(0);
    expect(storyProgress([-1800, -900, 400], 900)).toBe(3);
  });

  test("holds still while a stage is being read", () => {
    expect(storyProgress([400, 1300], 900)).toBe(1);
    expect(storyProgress([100, 1000], 900)).toBe(1);
  });

  test("moves half a stage when the title is halfway in", () => {
    expect(storyProgress([0, 0.68 * 900], 900)).toBeCloseTo(1.5);
  });
});
