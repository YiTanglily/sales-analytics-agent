export const translateLanguage = {
  english: {
    // first page

    slogan: "Make your business strategy easier",
    sloganSub: "Upload your sales data and get instant AI-powered insights",
    getStarted: "Get Started",
    login: "Login",

    // authorization
    loginTitle: "Login",
    registerTitle: "Register",
    email: "Email",
    password: "Password",
    confirm: "Confirm",
    switchToRegister: "No account? Register →",
    switchToLogin: "Already have an account? Login →",

    // dashboard
    dashboard: "Dashboard",
    uploadCSV: "Upload CSV",
    uploadData: "Upload Data",
    dragDrop: "Drag & drop your CSV file here",
    chooseFile: "Choose file",
    totalRevenue: "Total Revenue",
    validOrders: "Valid Orders",
    returnRate: "Return Rate",
    categories: "Categories",
    categoryRevenue: "Category Revenue",
    monthlyTrend: "Monthly Revenue Trend",
    returnRateChart: "Category Return Rate (%)",
    aiChat: "AI Chat",
    askQuestion: "Ask questions...",
    send: "Send",
    aiThinking: "AI is thinking...",
    analyzing: "AI is analyzing your data...",
    aiReport: "AI Analysis Report",
    logout: "Logout",

    // column mapping
    mapColumns: "Map Columns",
    priceCol: "Price column",
    qtyCol: "Quantity column",
    categoryCol: "Category column",
    dateCol: "Date column",
    required: "*required",
    optional: "(Optional)",
    analyze: "Analyze",
    pleaseChoose: "-- please choose --",
    none: "-- none --",

    // navigation
    navDashboard: "Dashboard",
    navUpload: "Upload data",
    navAnalytics: "Analytics",
    navAiChat: "AI chat",
    navSettings: "Settings",
    navLogout: "Logout",
  },

  chinese: {
    // first page

    slogan: "让你的商业策略更简单",
    sloganSub: "请上传您的销售数据,即刻获得AI驱动的商业洞察",
    getStarted: "开始体验",
    login: "登陆",

    // authorization
    loginTitle: "登陆",
    registerTitle: "注册",
    email: "邮件",
    password: "新密码",
    confirm: "确认",
    switchToRegister: "没有账号？注册 →",
    switchToLogin: "已有账号？登陆 →",

    // dashboard
    dashboard: "数据分析板",
    uploadCSV: "上传 CSV文件",
    uploadData: "上传数据",
    dragDrop: "直接拖拽 CSV文件到此处",
    chooseFile: "选择文件",
    totalRevenue: "总收入",
    validOrders: "有效订单",
    returnRate: "退货率",
    categories: "分类",
    categoryRevenue: "品类销售额",
    monthlyTrend: "月度收入趋势",
    returnRateChart: "品类退货率 (%)",
    aiChat: "AI咨询与对话",
    askQuestion: "请输入问题",
    send: "发送",
    aiThinking: "AI思考中,请耐心等待",
    analyzing: "AI 正在分析数据,请耐心等待",
    aiReport: "AI 报告",
    logout: "退出登陆",

    // column mapping
    mapColumns: "请选择列",
    priceCol: "价格",
    qtyCol: "数量",
    categoryCol: "品类",
    dateCol: "日期",
    required: "*必选",
    optional: "选填",
    analyze: "开始分析",
    pleaseChoose: "-- 请选择 --",
    none: "-- 无 --",

    // navigation
    navDashboard: "数据分析板",
    navUpload: "上传数据",
    navAnalytics: "分析",
    navAiChat: "AI咨询与对话",
    navSettings: "设置",
    navLogout: "退出",
  },
};
export type Language = "english" | "chinese";

export type TranslationKey = keyof typeof translateLanguage.english;
