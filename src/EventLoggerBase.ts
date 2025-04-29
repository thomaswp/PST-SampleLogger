import { EventInitiatorType as eventInitiatorType, EventType, MainTableEvent } from "./api";

export abstract class EventLoggerBase {

    public abstract logEvent(eventType: EventType, eventSpecificColumns: Partial<MainTableEvent>): void;

    public sessionStart(sessionID: string) {
        this.logEvent(EventType.SESSION_START, {
            SessionID: sessionID
        });
    }


    public sessionEnd(sessionID: string) {
        this.logEvent(EventType.SESSION_END, {
            SessionID: sessionID
        });
    }


    public projectOpen(projectID: string) {
        this.logEvent(EventType.PROJECT_OPEN, {
            ProjectID: projectID
        });
    }


    public projectClose(projectID: string) {
        this.logEvent(EventType.PROJECT_CLOSE, {
            ProjectID: projectID
        });
    }


    public fileCreate(codeStateSection: string, EventInitiator?: eventInitiatorType) {
        this.logEvent(EventType.FILE_CREATE, {
            CodeStateSection: codeStateSection, EventInitiator: EventInitiator
        });
    }
}