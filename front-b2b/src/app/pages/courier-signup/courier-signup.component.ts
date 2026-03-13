import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OtpModalComponent } from '../../shared/components/otp-modal/otp-modal.component';
import { CourierService, isValidEmail, VerifyOtpResponse, TranslatePipe } from '@vhandelivery/shared-ui';
import { RegistrationStateService } from '../../shared/services/registration-state.service';
import { Router } from '@angular/router';
import { GlobalModalComponent } from '../../shared/components/global-modal/global-modal.component';
import { ModalType } from '../../shared/types/modal-type.type';

@Component({
  selector: 'app-courier-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, OtpModalComponent, GlobalModalComponent, TranslatePipe],
  templateUrl: './courier-signup.component.html',
  styleUrls: ['./courier-signup.component.scss'],
})
export class CourierSignupComponent {

  vehicleTypes = [
    { value: 'BIKE', label: 'Xe đạp' },
    { value: 'MOTORBIKE', label: 'Xe máy' },
    { value: 'CAR', label: 'Ô tô' },
  ];

  // Cấu hình modal OTP và modal chung
  showOtpModal = false;

  modalConfig = {
    isOpen: false,
    type: 'success' as ModalType,
    title: '',
    message: '',
  };

  otpVerified = false;
  verificationToken: string | null = null;

  // Dữ liệu form
  formData = {
    name: '',
    phone: '',
    email: '',
    vehicleType: '',
    address: '',
    citizenIdNumber: '',
    driverLicenseNumber: '',
  }

  // Touched fields
  touched = {
    name: false,
    phone: false,
    email: false,
    vehicleType: false,
    address: false,
    citizenIdNumber: false,
    driverLicenseNumber: false,
  };

  @ViewChild(OtpModalComponent) otpModal!: OtpModalComponent;

  private readonly courierService = inject(CourierService);
  private readonly router = inject(Router);
  private readonly registrationStateService = inject(RegistrationStateService);

  // Hàm check field error
  hasError(fieldName: keyof typeof this.formData): boolean {
    const field = fieldName as keyof typeof this.formData;

    if (!this.touched[field]) return false;
    
    if (fieldName === 'email') {
      return !this.formData.email || !isValidEmail(this.formData.email);
    }

    const value = this.formData[fieldName];
    return !value || (typeof value === 'string' && value.trim() === '');
  }

  /** Validate form */
  validateForm(): boolean {
    Object.keys(this.formData).forEach(key => {
      const field = key as keyof typeof this.formData;
      this.touched[field] = true;
    })

    // required fields
    const requiredFields: (keyof typeof this.formData)[] = [
      'name',
      'phone',
      'email',
      'vehicleType',
      'address',
      'citizenIdNumber',
      'driverLicenseNumber',
    ]

    const isValid = requiredFields.every(field => {
      if (field === 'email') {
        return this.formData.email && isValidEmail(this.formData.email);
      }
      const value = this.formData[field];
      return value && (typeof value !== 'string' || value.trim() !== '');
    });

    return isValid;
  }

  /** field blur */
  onBlur(fildName: keyof typeof this.formData) {
    this.touched[fildName] = true;
  }

  /** Show Modal */
  showModal(type: ModalType, title: string, message: string) {
    this.modalConfig = {
      isOpen: true,
      type,
      title,
      message,
    }
  }

  /** Close Modal */
  closeModal() {
    this.modalConfig.isOpen = false;
  }

  /** Request OTP */
  requestOtp() {
    const phone = this.formData.phone;

    this.courierService.requestOtp(phone).subscribe({
      next: (response) => {
        this.showOtpModal = true;
        this.otpModal.startCountdown();
      },
      error: (error) => {
        this.showModal('error', 'modal.error', 'modal.otpInvalid');
      }
    })
  }

  onOtpResend() {
    this.requestOtp();
  }

  onOtpVerify(code: string) {
    const phone = this.formData.phone;

    this.courierService.verifyOtp(phone, code).subscribe({
      next: (res: VerifyOtpResponse) => {
        this.otpVerified = true;
        this.verificationToken = res.verificationToken;
        this.showOtpModal = false;
        this.otpModal.resetVerifying();
        this.submitRegistration();
      },
      error: (error) => {
        this.otpModal.resetVerifying();
        this.showModal('error', 'modal.error', 'modal.otpInvalid');

      }
    });
  }

  submitRegistration() {
    const createCourierRequest = {
      name: this.formData.name,
      phone: this.formData.phone,
      email: this.formData.email,
      vehicleType: this.formData.vehicleType,
      address: this.formData.address,
      citizenIdNumber: this.formData.citizenIdNumber,
      driverLicenseNumber: this.formData.driverLicenseNumber,
      verificationToken: this.verificationToken ?? '',
    }

    this.courierService.create(createCourierRequest).subscribe({
      next: (response) => {
        this.registrationStateService.markAsCompleted('courier');
        this.router.navigate(['/registration-success']);
      },
      error: (error) => {
        console.error('Courier registration failed', error);
        this.showModal('error', 'modal.registrationFailed', 'registrationFailedDesc');
      }
    })
  }

  // Handler submit form (chưa có logic)
  onSubmit(event: Event) {
    event.preventDefault();

    if (!this.validateForm()) {
      console.error('Form validation failed');
      const firstError = document.querySelector('.form-hint.error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    
    if (!this.otpVerified) {
      this.requestOtp();
      return;
    }

    this.submitRegistration();
  }
}
