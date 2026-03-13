import {
  TableConfig,
  TableHeaderConfig,
} from '../../../shared/interfaces/table.interface';
import { StatisticCardConfig } from '../../../shared/interfaces/statistic-card-config.interface';

export interface Product {
  [key: string]: unknown;
  id: string;
  name: { vi: string; en?: string; ko?: string };
  description?: { vi: string; en?: string; ko?: string };
  price: number;
  sku: string;
  stock: number;
  sectionId?: number;
  isActive: boolean;
  metadata?: { thumbnail?: string; images?: string[] };
  // Flattened useful properties for table display
  displayName?: string;
  thumbnailUrl?: string;
  createdAt?: string;
}

export interface ProductStatistics {
  totalProducts: number;
  activeProducts: number;
  outOfStock: number;
}

export function createProductStatisticCards(
  stats: ProductStatistics,
  formatNumber: (value: number) => string
): StatisticCardConfig[] {
  return [
    {
      value: formatNumber(stats.totalProducts),
      labelKey: 'Tổng sản phẩm', // Alternatively: admin.products.stats.total
      icon: 'assets/icons/icon-stat-store.svg',
      variant: 'primary',
    },
    {
      value: formatNumber(stats.activeProducts),
      labelKey: 'Đang hoạt động', // Alternatively: admin.products.stats.active
      icon: 'assets/icons/icon-stat-check.svg',
      variant: 'success',
      progress:
        stats.totalProducts > 0
          ? { current: stats.activeProducts, total: stats.totalProducts }
          : undefined,
    },
    {
      value: formatNumber(stats.outOfStock),
      labelKey: 'Hết hàng', // Alternatively: admin.products.stats.outOfStock
      icon: 'assets/icons/icon-stat-bell.svg',
      variant: 'error',
    },
  ];
}

export const PRODUCTS_TABLE_CONFIG: TableConfig<Product> = {
  id: 'products-table',
  columns: [
    {
      key: 'name',
      labelKey: 'Tên sản phẩm',
      type: 'custom',
      templateRef: 'productInfo',
      width: '320px',
    },
    {
      key: 'sku',
      labelKey: 'SKU',
      type: 'text',
    },
    {
      key: 'price',
      labelKey: 'Giá',
      type: 'custom',
      templateRef: 'price',
    },
    {
      key: 'stock',
      labelKey: 'Tồn kho',
      type: 'number',
      width: '100px',
    },
    {
      key: 'sectionId',
      labelKey: 'Danh mục (Section ID)',
      type: 'text',
    },
    {
      key: 'isActive',
      labelKey: 'Trạng thái',
      type: 'status',
      statusConfig: {
        true: { labelKey: 'common.status.active', variant: 'success' },
        false: { labelKey: 'common.status.inactive', variant: 'default' },
      },
    },
  ],
  actions: [
    {
      id: 'menu',
      labelKey: 'common.actions',
      icon: 'more',
      variant: 'default',
    },
  ],
  hoverable: true,
  rowIdKey: 'id',
};

export const PRODUCTS_TABLE_HEADER_CONFIG: TableHeaderConfig = {
  show: true,
  title: {
    labelKey: 'Quản lý sản phẩm',
    showCount: true,
  },
  search: {
    enabled: true,
    placeholderKey: 'Tìm kiếm sản phẩm theo tên, SKU...',
    minWidth: '23.75rem',
  },
  filters: [
    {
      id: 'status',
      labelKey: 'Lọc trạng thái',
      type: 'button',
    },
    {
      id: 'section',
      labelKey: 'Lọc danh mục',
      type: 'button',
    },
  ],
  actions: [
    {
      id: 'column',
      labelKey: 'Cột',
      icon: 'assets/icons/icon-column.svg',
      variant: 'outline',
      showOnMobile: true,
      showOnDesktop: true,
    },
    {
      id: 'add',
      labelKey: 'Thêm mới',
      icon: 'assets/icons/icon-plus.svg',
      variant: 'primary',
      showOnMobile: true,
      showOnDesktop: true,
      mobileFlexGrow: true,
    },
  ],
};
