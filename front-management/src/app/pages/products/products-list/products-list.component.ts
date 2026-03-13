import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  HostListener,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe, TranslationService, ProductService, AuthService } from '@vhandelivery/shared-ui';
import {
  DataTableComponent,
  TableCellDirective,
  MobileCardDirective,
  ActionMenuDirective,
} from '../../../shared/components/data-table/data-table.component';
import {
  SlideOverPanelComponent,
  SlideOverConfig,
} from '../../../shared/components/slide-over-panel/slide-over-panel.component';
import { AddProductFormComponent } from './components/add-product-form/add-product-form.component';
import {
  TablePagination,
  TablePageEvent,
  TableSortEvent,
  TableHeaderActionEvent,
  TableHeaderSearchEvent,
  TableHeaderFilterEvent,
} from '../../../shared/interfaces/table.interface';
import { StatisticCardComponent } from '../../../shared/components/statistic-card';
import { GlobalModalService } from '../../../shared/components/global-modal/global-modal.service';
import {
  Product,
  ProductStatistics,
  createProductStatisticCards,
  PRODUCTS_TABLE_CONFIG,
  PRODUCTS_TABLE_HEADER_CONFIG,
} from './products-list.config';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    DataTableComponent,
    TableCellDirective,
    MobileCardDirective,
    ActionMenuDirective,
    StatisticCardComponent,
    SlideOverPanelComponent,
    AddProductFormComponent,
  ],
  templateUrl: './products-list.component.html',
  styleUrls: ['./products-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsListComponent implements OnInit {
  private readonly modalService = inject(GlobalModalService);
  private readonly translationService = inject(TranslationService);
  private readonly productService = inject(ProductService);
  private readonly authService = inject(AuthService);
  // private readonly destroyRef = inject(DestroyRef); // To be used when fetching from real API

  readonly isLoading = signal(false);

  // Statistics data
  readonly statisticsData = signal<ProductStatistics>({
    totalProducts: 0,
    activeProducts: 0,
    outOfStock: 0,
  });

  // Slide-over panel state
  readonly isAddProductPanelOpen = signal(false);
  readonly addProductPanelConfig: SlideOverConfig = {
    titleKey: 'Thêm sản phẩm mới',
    width: 'xl',
    showCloseButton: true,
    showBackdrop: true,
    closeOnBackdropClick: true,
    closeOnEscape: true,
    showHeader: true,
    headerIcon: 'assets/icons/icon-plus.svg',
  };

  readonly statisticCards = computed(() =>
    createProductStatisticCards(this.statisticsData(), this.formatNumber)
  );

  readonly products = signal<Product[]>([]);
  readonly tableConfig = PRODUCTS_TABLE_CONFIG;
  readonly tableHeaderConfig = PRODUCTS_TABLE_HEADER_CONFIG;

  readonly pagination = signal<TablePagination>({
    page: 1,
    pageSize: 10,
    total: 0,
    pageSizeOptions: [10, 20, 50],
  });

  readonly searchTerm = signal('');
  readonly activeMobileMenuId = signal<string | null>(null);

  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.activeMobileMenuId()) {
      this.activeMobileMenuId.set(null);
    }
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.isLoading.set(true);
    // Mocking API call for demonstration. Replace with actual ProductService call later.
    setTimeout(() => {
      const mockProducts: Product[] = [
        {
          id: '1',
          name: { vi: 'Sản phẩm 1' },
          description: { vi: 'Mô tả chi tiết sản phẩm 1' },
          price: 150000,
          sku: 'SP001',
          stock: 10,
          sectionId: 1,
          isActive: true,
          metadata: { thumbnail: '' },
          displayName: 'Sản phẩm 1',
          thumbnailUrl: ''
        },
        {
          id: '2',
          name: { vi: 'Sản phẩm 2' },
          description: { vi: 'Mô tả chi tiết sản phẩm 2' },
          price: 250000,
          sku: 'SP002',
          stock: 0,
          sectionId: 2,
          isActive: false,
          metadata: { thumbnail: '' },
          displayName: 'Sản phẩm 2',
          thumbnailUrl: ''
        }
      ];
      this.products.set(mockProducts);
      this.statisticsData.set({
        totalProducts: 2,
        activeProducts: 1,
        outOfStock: 1
      });
      this.pagination.update(p => ({ ...p, total: 2 }));
      this.isLoading.set(false);
    }, 500);
  }

  private formatNumber(value: number): string {
    return value.toLocaleString('vi-VN');
  }

  onMenuAction(action: string, product: Product): void {
    console.log(`Menu action: ${action}`, product);
    this.activeMobileMenuId.set(null);
    // TODO: implement action features
  }

  toggleMobileMenu(event: Event, productId: string): void {
    event.stopPropagation();
    this.activeMobileMenuId.update((current) =>
      current === productId ? null : productId
    );
  }

  onPageChange(event: TablePageEvent): void {
    this.pagination.update((prev) => ({ ...prev, page: event.page }));
    this.loadProducts();
  }

  onSortChange(event: TableSortEvent): void {
    console.log('Sort changed:', event);
  }

  onHeaderSearch(event: TableHeaderSearchEvent): void {
    this.searchTerm.set(event.query);
  }

  onHeaderFilter(event: TableHeaderFilterEvent): void {
    console.log('Header filter clicked:', event.filterId);
  }

  onHeaderAction(event: TableHeaderActionEvent): void {
    console.log('Header action:', event.actionId);
    if (event.actionId === 'add') {
      this.isAddProductPanelOpen.set(true);
    }
  }

  closeAddProductPanel(): void {
    this.isAddProductPanelOpen.set(false);
  }

  private readonly addProductForm = viewChild(AddProductFormComponent);

  onAddProductSubmit(formData: any): void {
    this.addProductForm()?.isLoading.set(true);

    const user = this.authService.currentUser();
    const merchantId = user?.merchantExternalId;
    
    this.productService
      .create(formData, merchantId)
      // .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.addProductForm()?.isLoading.set(false);
          this.modalService.showSuccess(
            this.translationService.translate('common.status.success'),
            'Tạo sản phẩm thành công'
          );
          this.closeAddProductPanel();
          this.addProductForm()?.resetForm();
          this.loadProducts();
        },
        error: (error: any) => {
          console.error('Failed to create product:', error);
          this.addProductForm()?.isLoading.set(false);
          const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi tạo sản phẩm';
          this.modalService.showError(
            this.translationService.translate('common.status.error'),
            errorMessage
          );
        },
      });
  }
}
