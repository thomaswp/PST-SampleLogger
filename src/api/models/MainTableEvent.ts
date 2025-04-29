/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EventInitiatorType } from './EventInitiatorType';
import type { EventType } from './EventType';
/**
 * A class representing an event in the main table.
 */
export type MainTableEvent = {
    EventType: EventType;
    EventID: string;
    SubjectID: string;
    ToolInstances: string;
    CodeStateID: string;
    Order?: (number | null);
    ClientTimestamp?: (string | null);
    SessionID?: (string | null);
    ProjectID?: (string | null);
    CodeStateSection?: (string | null);
    EventInitiator?: (EventInitiatorType | null);
};

