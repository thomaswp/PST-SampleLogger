/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Body_addEventsWithCodeStates } from '../models/Body_addEventsWithCodeStates';
import type { CodeState } from '../models/CodeState';
import type { ColumnsFileCreate } from '../models/ColumnsFileCreate';
import type { ColumnsProjectClose } from '../models/ColumnsProjectClose';
import type { ColumnsProjectOpen } from '../models/ColumnsProjectOpen';
import type { ColumnsSessionEnd } from '../models/ColumnsSessionEnd';
import type { ColumnsSessionStart } from '../models/ColumnsSessionStart';
import type { MainTableEvent } from '../models/MainTableEvent';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class DefaultService {
    /**
     * Get Additional Column Types
     * Placeholder endpoint to get the additional column types.
     * @param requestBody
     * @returns any Successful Response
     * @throws ApiError
     */
    public static getAdditionalColumnTypesPlaceholderGet(
        requestBody: (ColumnsSessionStart | ColumnsSessionEnd | ColumnsProjectOpen | ColumnsProjectClose | ColumnsFileCreate),
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/placeholder',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Add Events
     * @param requestBody
     * @returns any Successful Response
     * @throws ApiError
     */
    public static addEvents(
        requestBody: Array<MainTableEvent>,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/events',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Add Code States
     * @param requestBody
     * @returns any Successful Response
     * @throws ApiError
     */
    public static addCodeStates(
        requestBody: Array<CodeState>,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/code_states',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Add Events With Code States
     * Add events and code states to the database at the same time to ensure consistency.
     * @param requestBody
     * @returns any Successful Response
     * @throws ApiError
     */
    public static addEventsWithCodeStates(
        requestBody: Body_addEventsWithCodeStates,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/events_with_code_states',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
