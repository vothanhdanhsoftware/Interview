import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  CourierService,
  CourierResponse,
  CourierApprovalStatus,
  CreateCourierRequest,
} from '@vhandelivery/shared-ui';
@Component({
  selector: 'app-courier-view',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './courier-view.component.html',
  styleUrls: ['./courier-view.component.css'],
})
export class CourierViewComponent implements OnInit {
  private readonly courierService = inject(CourierService);
  private readonly cdr = inject(ChangeDetectorRef);

  couriers: CourierResponse[] = [];

  // Pagination
  page = 1;
  limit = 10;
  total = 0;

  get totalPages(): number {
    return Math.ceil(this.total / this.limit);
  }

  get pages(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages && newPage !== this.page) {
      this.page = newPage;
      this.loadCouriers();
    }
  }

  approvalStatusFilter: CourierApprovalStatus | '' = '';
  CourierApprovalStatus = CourierApprovalStatus;

  startDate: string = '';
  endDate: string = '';

  rejectCourier: CourierResponse | null = null;
  rejectionReason = '';

  selectedCourier: CourierResponse | null = null;

  ngOnInit() {
    this.loadCouriers();
  }

  loadCouriers() {
    const params: any = {
      page: this.page,
      limit: this.limit,
    };

    if (this.approvalStatusFilter) {
      params.approvalStatus = this.approvalStatusFilter;
    }

    if (this.startDate) {
      params.startDate = this.startDate;
    }

    if (this.endDate) {
      params.endDate = this.endDate;
    }

    this.courierService.findAll(params).subscribe({
      next: (res) => {
        this.couriers = res.data ?? [];
        this.total = res.total ?? 0;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading couriers:', err);
      },
    });
  }

  setFilterStatus(approvalStatus: CourierApprovalStatus | '') {
    this.approvalStatusFilter = approvalStatus;
    this.page = 1;
    this.loadCouriers();
    console.log('Data filter:', this.loadCouriers);
  }

  applyDateFilter() {
    this.page = 1;
    this.loadCouriers();
  }

  clearDateFilter() {
    this.startDate = '';
    this.endDate = '';
    this.page = 1;
    this.loadCouriers();
  }

  approveCourier(id: number) {
    if (!confirm('Bạn có chắc muốn duyệt courier này?')) return;

    this.courierService.approve(id).subscribe({
      next: () => {
        alert('Duyệt thành công');
        this.loadCouriers();
      },
      error: (err) => {
        console.error(err);
        alert('Duyệt thất bại');
      },
    });
  }

  openRejectModal(courier: CourierResponse) {
    this.rejectCourier = courier;
    this.rejectionReason = '';
  }

  closeRejectModal() {
    this.rejectCourier = null;
    this.rejectionReason = '';
  }

  confirmReject() {
    if (!this.rejectCourier) return;

    this.courierService
      .reject(this.rejectCourier.id, this.rejectionReason)
      .subscribe({
        next: () => {
          alert('Đã từ chối courier');
          this.closeRejectModal();
          this.loadCouriers();
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  openDetail(courier: CourierResponse) {
    this.selectedCourier = { ...courier };
  }

  closeModal() {
    this.selectedCourier = null;
  }

  saveCourier() {
    if (!this.selectedCourier) return;

    const updateData: Partial<CreateCourierRequest> = {
      name: this.selectedCourier.name ?? undefined,
      phone: this.selectedCourier.phone ?? undefined,
      email: this.selectedCourier.email ?? undefined,
      address: this.selectedCourier.address ?? undefined,
      vehicleType: this.selectedCourier.vehicleType ?? undefined,
      citizenIdNumber: this.selectedCourier.citizenIdNumber ?? undefined,
      driverLicenseNumber: this.selectedCourier.driverLicenseNumber ?? undefined,
    };

    this.courierService
      .update(this.selectedCourier.id, updateData)
      .subscribe({
        next: () => {
          alert('Cập nhật thành công');
          this.closeModal();
          this.loadCouriers();
        },
        error: (err) => {
          console.error(err);
          alert('Cập nhật thất bại');
        },
      });
  }

  deleteCourier(id: number) {
    if (!confirm('Bạn có chắc muốn xóa courier này?')) return;

    this.courierService.remove(id).subscribe({
      next: () => {
        alert('Xóa thành công');
        this.loadCouriers();
      },
      error: (err) => {
        console.error(err);
        alert('Xóa thất bại');
      },
    });
  }

}
