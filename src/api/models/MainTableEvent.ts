/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EventInitiator } from './EventInitiator';
import type { EventType } from './EventType';
export type MainTableEvent = {
    TempCodeStateID: string;
    EventType: EventType;
    EventID: string;
    SubjectID: string;
    ToolInstances: string;
    Order?: (number | null);
    ClientTimestamp?: (string | null);
    SessionID?: (string | null);
    CodeStateSection?: (string | null);
    ProjectID?: (string | null);
    EventInitiator?: (EventInitiator | null);
};

