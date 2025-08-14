import type { ThemeConfig } from 'antd';

export const antdTheme: ThemeConfig = {
  token: {
    // Primary colors
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    colorInfo: '#1890ff',
    
    // Background colors
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorBgLayout: '#f5f5f5',
    
    // Border radius
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 4,
    
    // Font settings
    fontSize: 14,
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    
    // Spacing
    padding: 16,
    paddingLG: 24,
    paddingSM: 8,
    
    // Component specific tokens
    controlHeight: 40,
    controlHeightLG: 48,
    controlHeightSM: 32,
    
    // Box shadow
    boxShadow: '0 2px 8px 0 rgba(0, 0, 0, 0.15)',
    boxShadowSecondary: '0 1px 4px 0 rgba(0, 0, 0, 0.12)',
  },
  components: {
    Layout: {
      headerBg: '#ffffff',
      headerPadding: '0 24px',
      headerHeight: 64,
      siderBg: '#ffffff',
      bodyBg: '#f5f5f5',
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: '#e6f7ff',
      itemSelectedColor: '#1890ff',
      itemHoverBg: '#f5f5f5',
      itemActiveBg: '#e6f7ff',
    },
    Button: {
      primaryShadow: 'none',
      dangerShadow: 'none',
      defaultShadow: 'none',
    },
    Card: {
      paddingLG: 24,
      borderRadiusLG: 12,
    },
    Table: {
      headerBg: '#fafafa',
      headerSortActiveBg: '#f0f0f0',
      bodySortBg: '#fafafa',
    },
    Drawer: {
      paddingLG: 24,
    },
    Modal: {
      paddingLG: 24,
    },
    Form: {
      itemMarginBottom: 24,
      verticalLabelPadding: '0 0 8px',
    },
    Input: {
      paddingBlock: 8,
      paddingInline: 12,
    },
    Select: {
      optionPadding: '8px 12px',
    },
    DatePicker: {
      paddingBlock: 8,
      paddingInline: 12,
    },
    Tabs: {
      cardPadding: '12px 24px',
    },
    Badge: {
      dotSize: 8,
    },
    Tag: {
      // Custom tag styling handled via CSS
    },
    Statistic: {
      titleFontSize: 14,
      contentFontSize: 24,
    },
  },
};
