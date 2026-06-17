import { calculateStates } from "./analytics";

export async function analyzeData(
  data: any[],
  priceCol: string,
  qtyCol: string,
  categoryCol: string,
  dateCol?: string,
  language?: string,
): Promise<string> {
  const statistics = calculateStates(
    data,
    priceCol,
    qtyCol,
    categoryCol,
    dateCol,
  );
  const langInstruction =
    language === "chinese"
      ? "请用简体中文撰写整份报告。"
      : "Please write the entire report in English.";

  const prompt = `
You are a professional sales data analyst.
Here are the key statistics of the uploaded sales data:

- Total rows: ${statistics.totalRows}
- Valid rows (price & quantity > 0): ${statistics.validRow}
- Total revenue: $${statistics.totalRevenue}
- Overrall return-rate:${statistics.returnRate}

Category analysis:
${JSON.stringify(statistics.categoryAnalysis, null, 2)}
Top 5 products:
${JSON.stringify(statistics.topProducts, null, 2)}
Bottom 5 products:
${JSON.stringify(statistics.bottomProducts, null, 2)}
Anomalies info(the product with return rate> 2 * general level):
${JSON.stringify(statistics.anomalies, null, 2)}
Monthly revenue trend:
${JSON.stringify(statistics.monthlyTrend, null, 2)}
Monthly Growth rate:
${JSON.stringify(statistics.monthlyGrowth, null, 2)}




Please analyze this data and provide:
1. Key insights and trends
2. Top-performing categories
3. Poor-performing categories
4. Which category has the highest return rate?
5. Any anomalies or concerning patterns
6. Actionable recommendations

Keep the response clear and concise.${langInstruction}
`;

  const response = await fetch("/api/chat_api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
    }),
  });

  const result = await response.json();
  return result.choices[0].message.content;
  //   有的时候AI会给两个版本以上的答案，为了让系统简洁化，只保留和返回第一个答案。
}

//  ai chat
export async function chatWithHistoryData(
  question: string,
  history: { role: string; content: string }[],
  stats: any,
): Promise<string> {
  const systemMessage = `You are a professional sales data analyst.
You already got the data and have analyzed the sales data:
${JSON.stringify(stats, null, 2)}

Please to answer user's questions based on this data.Be specific and helpful.`;

  const messages = [
    { role: "system", content: systemMessage },
    ...history,
    { role: "user", content: question },
  ];

  const response = await fetch("/api/chat_api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      max_tokens: 1000,
    }),
  });

  const result = await response.json();
  return result.choices[0].message.content;
}
