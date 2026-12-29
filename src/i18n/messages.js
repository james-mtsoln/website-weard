import { ASIANCY_COPY } from "../weard/asiancy-i18n.js";
import { getTextTranslations } from "./translations/index.js";

const common = {
  navigation: {
    home: "Home",
    about: "About Us",
    roster: "Roster",
    asiancy: "Asiancy",
    contact: "Contact",
    new: "New",
    startCampaign: "Start a Campaign",
    startYourCampaign: "Start Your Campaign",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  footer: {
    tagline: "Distinctive talent. Culturally fluent work. UK ↔ Asia.",
    rights: "WEARD Management Limited. All rights reserved.",
  },
  notFound: {
    label: "Error 404",
    title: "Page not found",
    body: "The page you are looking for does not exist or may have moved. Head back home to explore WEARD.",
    action: "Back to homepage",
  },
};

const commonZhHans = {
  navigation: {
    home: "首页", about: "关于我们", roster: "创作者阵容", asiancy: "Asiancy", contact: "联系我们",
    new: "全新", startCampaign: "启动营销项目", startYourCampaign: "开始您的营销项目",
    openMenu: "打开菜单", closeMenu: "关闭菜单",
  },
  footer: { tagline: "独特创作者 · 跨文化创意 · 英国 ↔ 亚洲", rights: "WEARD Management Limited 保留所有权利。" },
  notFound: {
    label: "错误 404", title: "找不到页面",
    body: "您访问的页面不存在或已移动。返回首页，继续探索 WEARD。", action: "返回首页",
  },
};

const commonZhHant = {
  navigation: {
    home: "首頁", about: "關於我們", roster: "創作者名單", asiancy: "Asiancy", contact: "聯絡我們",
    new: "全新", startCampaign: "啟動行銷企劃", startYourCampaign: "開始您的行銷企劃",
    openMenu: "開啟選單", closeMenu: "關閉選單",
  },
  footer: { tagline: "獨特創作者 · 跨文化創意 · 英國 ↔ 亞洲", rights: "WEARD Management Limited 保留所有權利。" },
  notFound: {
    label: "錯誤 404", title: "找不到頁面",
    body: "您瀏覽的頁面不存在或已移動。返回首頁，繼續探索 WEARD。", action: "返回首頁",
  },
};

// English remains the source locale; Chinese catalogs cover the complete public UI.
export const getMessages = (locale = "en", page) => ({
  common: locale === "zh-hans" ? commonZhHans : locale === "zh-hant" ? commonZhHant : common,
  asiancy: ASIANCY_COPY[locale] || ASIANCY_COPY.en,
  text: getTextTranslations(locale, page),
});

export { common as commonMessages };
