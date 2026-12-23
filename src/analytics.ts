export const parseNumber = (v: string | undefined): number | null => {
  if (v === undefined) return null;

  const s = String(v).replace(/[^\d,.]/g, "");
  const hasDecimal = /[,.]\d\d?$/.test(s);

  let normalized: string;
  if (hasDecimal) {
    const lastSep = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
    const intPart = s.slice(0, lastSep).replace(/[.,]/g, "");
    const decPart = s.slice(lastSep + 1);

    normalized = `${intPart}.${decPart}`;
  } else {
    normalized = s.replace(/[.,]/g, "");
  }
  if (normalized === "") return null;
  const n = Number(normalized);

  if (Number.isNaN(n)) return null;
  return String(v).trim().startsWith("-") ? -n : n;
};

const buildMonth = (year: string, month: string): string | null => {
  const m = Number(month);
  if (m < 1 || m > 12) return null;
  return `${year}-${month.padStart(2, "0")}`;
};

export const toMonth = (date: string | undefined): string | null => {
  if (!date) return null;
  const s = date.trim();

  // Format 1: 2026-03-15
  const f1 = s.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})([T ].*)?$/);
  if (f1) return buildMonth(f1[1], f1[2]);
  // Format 2: 15/03/2026 (day first)
  const f2 = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})([T ].*)?$/);
  if (f2) return buildMonth(f2[3], f2[2]);
  return null;
};

export function calculateStates(
  data: any[],
  priceCol: string,
  qtyCol: string,
  categoryCol: string,
  dateCol?: string,
) {
  const getPrice = (row: any) => parseNumber(row[priceCol]) ?? 0;
  const getQty = (row: any) => parseNumber(row[qtyCol]) ?? 0;
  const getRevenue = (row: any) => getPrice(row) * getQty(row);

  // Cleaning Data
  const validData = data.filter((row) => getPrice(row) > 0 && getQty(row) > 0);
  const total = validData.length;

  // Total Sales Volume
  const totalSale = validData.reduce((sum, row) => sum + getRevenue(row), 0);

  // Return rate
  const returnData = (row: any) => {
    const r = row["Return"] || row["return"] || row["退货"] || "0";
    return r === "1" || r === "yes" || r === "Yes";
  };
  const returnCount = validData.filter(returnData).length;
  const returnRate = ((returnCount / total) * 100).toFixed(2);

  // category revenue and the detail of returning-rate
  const categoryData: Record<
    string,
    { revenue: number; count: number; returns: number }
  > = {};
  validData.forEach((row) => {
    const cat = row[categoryCol] || "Unknown";

    if (!categoryData[cat]) {
      categoryData[cat] = { revenue: 0, count: 0, returns: 0 };
    }
    categoryData[cat].revenue += getRevenue(row);
    categoryData[cat].count += 1;

    const isReturn = returnData(row);
    if (isReturn) {
      categoryData[cat].returns += 1;
    }
  });

  //  organise the data as a table
  const categoryAnalysis = Object.entries(categoryData).map(
    ([cat, statistics]) => ({
      category: cat,
      revenue: statistics.revenue.toFixed(2),
      count: statistics.count,
      returnRate:
        ((statistics.returns / statistics.count) * 100).toFixed(2) + "%",
      revenueShare: ((statistics.revenue / totalSale) * 100).toFixed(2) + "%",
    }),
  );

  // Anomaly Detection:
  // Product categories with a return rate exceeding twice the average.

  const averageReturnRate = returnCount / total;
  const anomalies = categoryAnalysis.filter(
    (cat) => parseFloat(cat.returnRate) / 100 > averageReturnRate * 2,
  );

  //   Top 5 popular products
  const productData: Record<string, { revenue: number; count: number }> = {};
  validData.forEach((row) => {
    const productName =
      row["ProductName"] ||
      row["product_name"] ||
      row["Item Name"] ||
      row["产品"] ||
      row["产品名"] ||
      "Unknown";
    if (!productData[productName]) {
      productData[productName] = { revenue: 0, count: 0 };
    }
    productData[productName].revenue += getRevenue(row);
    productData[productName].count += 1;
  });

  const productArray = Object.entries(productData);
  const top5 = [...productArray]
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 5);
  const topProducts = top5.map(([productName, statistics]) => ({
    productName,
    revenue: statistics.revenue.toFixed(2),
    count: statistics.count,
  }));

  //  the produces with poor sales-performance
  const bottom5 = [...productArray]
    .sort((a, b) => a[1].revenue - b[1].revenue)
    .slice(0, 5);
  const bottomProducts = bottom5.map(([productName, statistics]) => ({
    productName,
    revenue: statistics.revenue.toFixed(2),
    count: statistics.count,
  }));

  // the monthly sales trend
  const monthlyTrend: Record<string, number> = {};
  if (dateCol) {
    validData.forEach((row) => {
      const month = toMonth(row[dateCol]);
      if (month !== null) {
        // saving the year and month
        monthlyTrend[month] = (monthlyTrend[month] || 0) + getRevenue(row);
      }
    });
  }

  // rising
  const months = Object.keys(monthlyTrend).sort();
  const monthlyGrowth: Record<string, string> = {};
  months.forEach((month, index) => {
    if (index > 0) {
      const previous = monthlyTrend[months[index - 1]];
      const current = monthlyTrend[month];
      const growth = (((current - previous) / previous) * 100).toFixed(2);
      monthlyGrowth[month] = growth + "%";
    }
  });

  return {
    totalRows: data.length,
    validRow: total,
    totalRevenue: totalSale.toFixed(2),
    returnRate,
    categoryAnalysis,
    anomalies,
    topProducts,
    bottomProducts,
    monthlyTrend,
    monthlyGrowth,
  };
}
