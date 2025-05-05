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
    CourseID?: (string | null);
    CourseSectionID?: (string | null);
    TermID?: (string | null);
    AssignmentID?: (string | null);
    AssignmentIsGraded?: (boolean | null);
    ProblemID?: (string | null);
    ProblemIsGraded?: (boolean | null);
    Attempt?: (number | null);
    ExperimentalCondition?: (string | null);
    TeamID?: (string | null);
    LoggingErrorID?: (string | null);
    IsFabricatedEvent?: (boolean | null);
    SessionID?: (string | null);
    CodeStateSection?: (string | null);
    ProjectID?: (string | null);
    EventInitiator?: (EventInitiator | null);
};

