import { ErrorHandler } from "./ErrorHandler";
import { EventLoggerBase } from "./EventLoggerBase";
import { LogState } from "./LogState";
import { generateID } from "./Util";
import { MainTableEvent, EventType, DefaultService, EventInitiatorType } from "./api";
import moment from 'moment';

export class EventLogger extends EventLoggerBase {

    private state: LogState;

    constructor(startState: LogState) {
        super();
        this.state = startState;
        this.state.Order = this.state.Order || 0;
    }

    public updateState(newState: Partial<LogState>) {
        this.state = { ...this.state, ...newState };
    }

    public logEvent(eventType: EventType, eventSpecificColumns: Partial<MainTableEvent>) {
        const now = moment();
        // ISO 8601 format with milliseconds in local timezone
        const timestamp = now.format('YYYY-MM-DDTHH:mm:ss.SSSZ');

        const event: MainTableEvent = {
            EventType: eventType,
            EventID: generateID(),
            SubjectID: this.state.SubjectID,
            ToolInstances: this.state.ToolInstances,
            CodeStateID: this.state.CodeStateID,
            Order: this.state.Order,
            // Assuming we update the spec to have timezone included
            ClientTimestamp: timestamp,
            ...eventSpecificColumns
        };

        // TODO: Should the server modify this to make order global...
        // or should events always be within session (I like the former)
        this.state.Order = (this.state.Order ?? 0) + 1;

        // TODO: Batch send
        DefaultService.addEvents([event]);
    }

    private lastSessionID: string | null = null;

    sessionStart(sessionID?: string) {
        if (this.lastSessionID) {
            ErrorHandler.logError(`Session already started with ID: ${this.lastSessionID}`);
        }
        this.lastSessionID = sessionID || generateID();

        super.sessionStart(this.lastSessionID);
    }

    sessionEnd() {
        if (this.lastSessionID == null) {
            ErrorHandler.logError("Session not started");
            this.lastSessionID = generateID();
        }
        super.sessionEnd(this.lastSessionID);
        this.lastSessionID = null;
    }
}