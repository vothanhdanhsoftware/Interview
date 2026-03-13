import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { CourierListResponse, CourierQueryParams, CourierResponse, CreateCourierRequest } from "../interfaces/courier.interface";
import { Observable } from "rxjs";
import { RequestOtpRequest, RequestOtpResponse, VerifyOtpRequest, VerifyOtpResponse } from "../interfaces/otp.interface";

@Injectable({  providedIn: 'root' })
export class CourierService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = '/api/couriers';

    /** findAll */
    findAll(params: CourierQueryParams = {}): Observable<CourierListResponse> {
        let httpParams = new HttpParams();

        if (params.page) {
            httpParams = httpParams.set('page', params.page.toString());
        }

        if (params.limit) {
            httpParams = httpParams.set('limit', params.limit.toString());
        }

        if (params.approvalStatus) {
            httpParams = httpParams.set('approvalStatus', params.approvalStatus);
        }

        if (params.startDate) {
            httpParams = httpParams.set('startDate', params.startDate);
        }

        if (params.endDate) {
            httpParams = httpParams.set('endDate', params.endDate);
        }

        return this.http.get<CourierListResponse>(this.baseUrl, {
            params: httpParams,
            withCredentials: true,
        });
    }

    /** create new courier */
    create(courier: CreateCourierRequest): Observable<CourierResponse> {
        return this.http.post<CourierResponse>(`${this.baseUrl}/register`, courier, {
            withCredentials: true,
        });
    }

    /** findOne */
    findOne(courierId: number): Observable<CourierResponse> {
        return this.http.get<CourierResponse>(`${this.baseUrl}/${courierId}`, {
            withCredentials: true,
        });
    }

    /** remove */
    remove(courierId: number):Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${courierId}`, {
            withCredentials: true,
        });
    }

    /** approve */
    approve(courierId: number): Observable<CourierResponse> {
        return this.http.patch<CourierResponse>(`${this.baseUrl}/${courierId}/approve`, {}, {
            withCredentials: true,
        });
    }

    /** reject */
    reject(courierIdid: number, reason: string): Observable<CourierResponse> {
        return this.http.patch<CourierResponse>(`${this.baseUrl}/${courierIdid}/reject`, { reason }, {
            withCredentials: true,
        });
    }

    /** update courier */
    update(courierId: number, data: Partial<CreateCourierRequest>): Observable<CourierResponse> {
        return this.http.patch<CourierResponse>(`${this.baseUrl}/${courierId}`, data, {
            withCredentials: true,
        });
    }

    /** Request OTP for phone number */
    requestOtp(phone: string): Observable<RequestOtpResponse> {
        const payload: RequestOtpRequest = { phone };
        return this.http.post<RequestOtpResponse>(`${this.baseUrl}/otp/request`, payload, {
            withCredentials: true,
        });
    }

    /** Verify OTP for phone number */
    verifyOtp(phone: string, code: string): Observable<VerifyOtpResponse> {
        const payload: VerifyOtpRequest = { phone, code };
        return this.http.post<VerifyOtpResponse>(
        `${this.baseUrl}/otp/verify`,
        payload
        );
    }
}