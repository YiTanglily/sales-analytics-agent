export function calculateStates(
  data: any[],
  priceCol: string,
  qtyCol: string,
  categoryCol: string,
  dateCol?: string,
) {
  const total = data.length;

  const getPrice = (row: any) => parseFloat(row[priceCol] || "0");
  const getQty = (row: any) => parseFloat(row[qtyCol] || "0");
  const getRevenue = (row: any) => getPrice(row) * getQty(row);

  // Cleaning Data
  const validData = data.filter((row) => getPrice(row) > 0 && getQty(row) > 0);

  // Total Sales Volume
  const totalSale = validData.reduce((sum, row) => sum + getRevenue(row), 0);

  // Return rate
  const returnData = (row: any) => {
    const r = row["Return"] || row["return"] || row["退货"] || "0";
    return r === "1" || r === "yes" || r === "Yes";
  };
  const returnCount = data.filter(returnData).length;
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

  //  finding the top 5 products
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
      const date = row[dateCol];
      if (date) {
        const month = date.slice(0, 7);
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
    totalRows: total,
    validRow: validData.length,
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
