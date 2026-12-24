import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import { calculateStates, parseNumber, toMonth } from "../analytics";
import messyCsv from "./fixtures/messy-sales.csv?raw";

type Row = Record<string, string>;

// Same parser options as the upload in Dashboard.tsx
const parseCsv = (csv: string) =>
  Papa.parse<Row>(csv, { header: true, skipEmptyLines: "greedy" }).data;

const run = (rows: Row[]) =>
  calculateStates(rows, "Price", "Quantity", "Category", "Date");

// One valid sale. Each test only changes the field it is about.
const sale = (changes: Partial<Row> = {}): Row => ({
  ProductName: "Runner",
  Category: "Shoes",
  Price: "10",
  Quantity: "1",
  Date: "2026-03-15",
  Return: "0",
  ...changes,
});

describe("#1 parseNumber", () => {
  it.each([
    ["39,50", 39.5],
    ["39.5", 39.5],
    ["1.249,00", 1249],
    ["1,249.00", 1249],
    ["€89,90", 89.9],
    ["1,249", 1249],
    ["1.234.567", 1234567],
    ["0.125", 0.125],
    ["0,500", 0.5],
    ["19.9900", 19.99],
    ["1,234.567", 1234.567],
    ["1250", 1250],
    ["kr. 50", 50],
    ["1.249,00 kr.", 1249],
    ["-5", -5],
    ["-50 kr.", -50],
    ["kr. -50", -50],
    ["€-5", -5],
    ["", null],
    ["abc", null],
  ])("reads %j as %j", (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });
});

describe("#2 toMonth", () => {
  it.each([
    ["2026-03-15", "2026-03"],
    ["2026-03-15 10:30", "2026-03"],
    ["2026-03-15T10:30:00Z", "2026-03"],
    ["2026.03.15", "2026-03"],
    ["2026/03/15", "2026-03"],
    ["2026/3/5 10:30", "2026-03"],
    ["2026-03", "2026-03"],
    ["15/03/2026", "2026-03"],
    ["15-03-2026", "2026-03"],
    ["15.03.2026", "2026-03"],
    ["3/9/2026", "2026-09"],
    ["15/13/2026", null],
    ["2026.13.15", null],
    ["2026-13", null],
    ["abc", null],
    ["", null],
  ])("reads %j as %j", (input, expected) => {
    expect(toMonth(input)).toBe(expected);
  });
});

describe("#3 return rate only counts valid rows", () => {
  it("ignores a returned row that has no price", () => {
    const stats = run([
      sale({ Return: "Yes" }),
      sale(),
      sale(),
      sale(),
      sale({ Price: "", Return: "Yes" }),
    ]);
    expect(stats.returnRate).toBe("25.00"); // 1 of 4, not 2 of 5
    expect(stats.categoryAnalysis[0].returnRate).toBe("25.00%");
  });

  it("does not let invalid rows create an anomaly", () => {
    // Bags: 1 of 2 returned. Valid rows: 1 of 4. Exactly twice, so no anomaly.
    // Counting the invalid row too makes the average 1 of 5, and flags Bags.
    const stats = run([
      sale({ Category: "Bags", Return: "1" }),
      sale({ Category: "Bags" }),
      sale({ Category: "Hats" }),
      sale({ Category: "Hats" }),
      sale({ Category: "Hats", Price: "" }),
    ]);
    expect(stats.anomalies).toEqual([]);
  });
});

describe("#4 return markers", () => {
  it.each(["1", "yes", "Yes", "YES", " yes ", "Y", "true", "是"])(
    "counts %j as returned",
    (marker) => {
      expect(run([sale({ Return: marker })]).returnRate).toBe("100.00");
    },
  );

  it.each(["0", "no", "", "false"])("does not count %j", (marker) => {
    expect(run([sale({ Return: marker })]).returnRate).toBe("0.00");
  });
});

describe("#5 dividing by zero", () => {
  it.each([
    ["an empty file", []],
    ["a file with only invalid rows", [sale({ Price: "0" })]],
  ])("gives no NaN or Infinity for %s", (_, rows) => {
    const stats = run(rows);
    expect(stats.returnRate).toBe("0.00");
    expect(JSON.stringify(stats)).not.toMatch(/NaN|Infinity/);
  });

  it("gives null growth when the month before has no sales", () => {
    const stats = run([
      sale({ Date: "2025-12-01", Price: "100" }),
      sale({ Date: "2026-01-01", Price: "150" }),
      sale({ Date: "2026-03-01", Price: "300" }),
    ]);
    expect(stats.monthlyGrowth).toEqual({ "2026-01": "50.00%", "2026-03": null });
  });
});

describe("#6 products without a name", () => {
  it("are counted, but not ranked", () => {
    const stats = run([
      sale({ ProductName: "", Price: "999" }),
      sale({ ProductName: "  ", Price: "999" }),
      sale(),
    ]);
    expect(stats.topProducts.map((p) => p.productName)).toEqual(["Runner"]);
    expect(stats.bottomProducts.map((p) => p.productName)).toEqual(["Runner"]);
    expect(stats.unnamedRows).toBe(2);
  });
});

describe("#7 anomalies", () => {
  it("does not flag a category at exactly twice the average", () => {
    // Bags: 2 of 3 returned. All rows: 2 of 6. Exactly twice, so not MORE than twice.
    // Rounding first turns 66.666...% into 66.67% and flags it by mistake.
    const stats = run([
      sale({ Category: "Bags", Return: "1" }),
      sale({ Category: "Bags", Return: "1" }),
      sale({ Category: "Bags" }),
      sale({ Category: "Hats" }),
      sale({ Category: "Hats" }),
      sale({ Category: "Hats" }),
    ]);
    expect(stats.anomalies).toEqual([]);
  });
});

// Expected values worked out by hand from the CSV, not copied from the app.
describe("a messy CSV from start to finish", () => {
  const stats = run(parseCsv(messyCsv));

  it("counts the rows", () => {
    expect(stats.totalRows).toBe(12); // the blank line is not a row
    expect(stats.validRow).toBe(10); // not: price 0, missing quantity
    expect(stats.unnamedRows).toBe(1);
  });

  it("adds up the revenue and the return rate", () => {
    expect(stats.totalRevenue).toBe("3703.80");
    expect(stats.returnRate).toBe("20.00"); // 2 of 10
  });

  it("splits the revenue by category", () => {
    expect(stats.categoryAnalysis).toEqual(
      expect.arrayContaining([
        { category: "Shoes", revenue: "3369.00", count: 4, returnRate: "0.00%", revenueShare: "90.96%" },
        { category: "Bags", revenue: "279.80", count: 3, returnRate: "66.67%", revenueShare: "7.55%" },
        { category: "Hats", revenue: "55.00", count: 3, returnRate: "0.00%", revenueShare: "1.48%" },
      ]),
    );
    expect(stats.categoryAnalysis).toHaveLength(3);
    expect(stats.anomalies.map((a) => a.category)).toEqual(["Bags"]);
  });

  it("ranks the products", () => {
    expect(stats.topProducts.map((p) => [p.productName, p.revenue])).toEqual([
      ["Runner", "1328.00"],
      ["Tote", "179.80"],
      ["Clutch", "100.00"],
      ["Sandal", "41.00"],
      ["Cap", "40.00"],
    ]);
    expect(stats.bottomProducts[0].productName).toBe("Beanie");
  });

  it("puts the months in order, even if the CSV is not", () => {
    const months = Object.entries(stats.monthlyTrend).map(([month, revenue]) => [
      month,
      revenue.toFixed(2),
    ]);
    expect(months).toEqual([
      ["2026-01", "1369.00"],
      ["2026-02", "2179.80"],
      ["2026-04", "145.00"],
    ]);
    expect(stats.monthlyGrowth).toEqual({ "2026-02": "59.23%", "2026-04": null });
  });
});
