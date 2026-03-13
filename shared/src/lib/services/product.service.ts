import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ProductListResponse, ProductQueryParams } from "../interfaces/product.interface";

@Injectable({  providedIn: 'root' })
export class ProductService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = '/api/products';

    /** findAll */
    findAll(params: ProductQueryParams = {}): Observable<ProductListResponse> {
        let httpParams = new HttpParams();

        if (params.page) {
            httpParams = httpParams.set('page', params.page.toString());
        }

        if (params.limit) {
            httpParams = httpParams.set('limit', params.limit.toString());
        }

        return this.http.get<ProductListResponse>(this.baseUrl, {
            params: httpParams,
            withCredentials: true,
        });
    }

    create(merchantId: number, payload: any): Observable<any> {
        return this.http.post<any>(
            `${this.baseUrl}?merchantId=${merchantId}`,
            payload,
            { withCredentials: true }
        );
    }
}