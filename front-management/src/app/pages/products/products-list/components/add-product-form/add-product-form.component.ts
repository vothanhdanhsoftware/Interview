import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe, SelectOption } from '@vhandelivery/shared-ui';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CustomSelectComponent } from '../../../../../shared/components/custom-select/custom-select.component';
import { Product } from '../../products-list.config'; // Replace with DTO when available in shared-ui if needed

@Component({
  selector: 'app-add-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslatePipe,
    CustomSelectComponent,
  ],
  templateUrl: './add-product-form.component.html',
  styleUrl: './add-product-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddProductFormComponent {
  private readonly fb = inject(FormBuilder);
  // private readonly categoryService = inject(CategoryService); // Inject when needed for categories/sections
  private readonly destroyRef = inject(DestroyRef);

  // Section/Category options
  // readonly sectionOptions = signal<SelectOption[]>([]);
  readonly statusOptions = signal<SelectOption[]>([
    { value: 'true', label: 'Đang bán' },
    { value: 'false', label: 'Ngừng bán' },
  ]);

  sectionOptions: SelectOption[] = [
    { value: '1', label: 'Món chính' },
    { value: '2', label: 'Món phụ' },
    { value: '3', label: 'Nước uống' }
  ];

  readonly submitForm = output<unknown>(); // Use specific type when AddProductDTO is ready
  readonly cancelForm = output<void>();

  readonly isLoading = signal(false);
  readonly previewImage = signal<string | null>(null);

  readonly form: FormGroup = this.fb.group({
    nameVi: ['', [Validators.required, Validators.minLength(2)]],
    descriptionVi: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    sku: ['', [Validators.required]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sectionId: [''],
    isActive: [true, [Validators.required]],
    thumbnailUrl: [''],
  });


  hasError(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }

  getErrorKey(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.hasError('required')) return 'common.validation.required';
    if (field?.hasError('minlength')) return 'common.validation.minLength';
    if (field?.hasError('min')) return 'Giá trị không hợp lệ';
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    
    // Transform form values into the expected API DTO shape
    const formVals = this.form.value;
    const createProductDto = {
      name: { vi: formVals.nameVi },
      description: { vi: formVals.descriptionVi },
      price: Number(formVals.price),
      sku: formVals.sku,
      stock: Number(formVals.stock),
      sectionId: formVals.sectionId ? Number(formVals.sectionId) : undefined,
      isActive: formVals.isActive,
      metadata: { thumbnail: formVals.thumbnailUrl }
    };

    this.submitForm.emit(createProductDto);
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      if (!file.type.startsWith('image/')) return;
      if (file.size > 5 * 1024 * 1024) return; // 5MB limit

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.previewImage.set(result);
        this.form.patchValue({ thumbnailUrl: result }); // Assuming base64 for now
      };
      reader.readAsDataURL(file);
    }
  }

  clearImage(): void {
    this.previewImage.set(null);
    this.form.patchValue({ thumbnailUrl: '' });
  }

  onCancel(): void {
    this.cancelForm.emit();
  }

  resetForm(): void {
    this.form.reset({
      price: 0,
      stock: 0,
      isActive: true,
    });
    this.previewImage.set(null);
  }
}
