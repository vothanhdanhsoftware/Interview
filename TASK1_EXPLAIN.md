# Task 1 - Code Review & Critical Issue Analysis

# Issue 1: Hàm findAll() không có pagination

Severity: Critical

File: src/app/product/product.service.ts

Lines: 74

Problem: API trả về toàn bộ products làm khi load dữ liệu sẽ chậm, server crash

Fix:

async findAll(pagination: PaginationDto) {

const { page = 1, limit = 10 } = pagination;
const skip = (page - 1) \* limit;

return this.prisma.product.findMany({
skip,
take: limit
});

}

# Issue 2: MerchantId chưa được kiểm tra

Severity: Critical

File: src/app/product/product.service.ts

Lines: 65

Problem: Product có thể được tạo với merchantId không tồn tại, điều này gây broken relation trong database

Fix: merchantId: Number(merchantId) và có thể kiểm tra trước

const merchant = await this.prisma.merchant.findUnique({
where: { id: Number(merchantId) }
});

if (!merchant) {
throw new NotFoundException('Merchant not found');
}

# Issue 3: MerchantId không được validate

Severity: Critical

File: src/app/product/product.controller.ts

Lines: 39

Problem: merchantId trong request body không được validate bằng class-validator.

Fix: Tạo DTO cho query

export class CreateProductDto {
@IsNumber()
merchantId: number;

}

# Issue 4: bcrypt salt rounds không xác định

Severity: Major

File: src/app/users/users.service.ts

Lines: 48

Problem: Không chỉ định salt rounds, bcrypt nằm trong khoảng 10-12

Fix: const salt = await bcrypt.genSalt(12)

# Issue 5: Delete product không soft delete

Severity: Minor

File: src/app/product/product.service.ts

Lines: 160

Problem: product xóa vĩnh viễn làm mất dữ liệu

Fix: Xóa mềm

## Top 3 Critical Issues

1. Thiếu Pagination trong hàm findAll()
   Không có pagination khiến cho API trả về một lượng dữ liệu rất lớn dẫn đến:

- Thời gian API phản hồi chậm.
- Tăng sử dụng bộ nhớ trên server.

2. Không kiểm tra sự tồn tại của merchantId
   Cần phải kiểm tra merchantId có tồn tại trong bảng merchant hay không, nếu không có sẽ gây ra lỗi truy vấn quan hệ giữa product và merchant

3. Thiếu validation cho dữ liệu request
   merchantId trong request chưa được validate thông qua DTO, nếu khôn có validation, client gửi dữ liệu không hợp lệ có thể gây ra lỗi.
