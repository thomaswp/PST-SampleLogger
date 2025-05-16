import { ErrorHandler } from "./ErrorHandler";
import { EventLoggerBase } from "./EventLoggerBase";
import { LogState } from "./LogState";
import { generateID } from "./Util";
import { MainTableEvent, EventType, ColumnsFileCreate, DefaultService, EventInitiator, OpenAPI, CodeStateSection, TempCodeState, LogResult } from "./api";
import moment from 'moment';

export type AdditionalColumns = Parameters<typeof DefaultService.getAdditionalColumnTypesPlaceholderGet>[0];

export type CodeState = CodeStateSection[];

export class EventLogger extends EventLoggerBase {

    private state: LogState;

    private currentCodeStateID = 0;
    private codeStateHistory: TempCodeState[] = [{TempCodeStateID: "0", Sections: null}];

    constructor(startState: LogState) {
        super();
        this.state = startState;
        this.state.Order = this.state.Order || 0;
    }

    // TODO: Consider authentication, etc., and better understand this
    public static configure(baseURL: string) {
        if (baseURL.endsWith('/')) {
            baseURL = baseURL.slice(0, -1);
        }
        OpenAPI.BASE = baseURL;
        // OpenAPI.CREDENTIALS = 'include';
        // OpenAPI.WITH_CREDENTIALS = true;
    }

    public updateState(newState: Partial<LogState>) {
        this.state = { ...this.state, ...newState };
    }

    public updateSingleFileCodeState(code: string) {
        this.updateMultipartCodeState([{
            Code: code,
        }]);
    }

    public updateMultipartCodeState(codestate: CodeState) {
        this.currentCodeStateID++;
        const nextCodeState = {
            TempCodeStateID: this.currentCodeStateID.toString(),
            Sections: codestate,
        }
        this.codeStateHistory.push(nextCodeState);
    }

    public logEvent<T extends Partial<MainTableEvent>>(eventType: EventType, eventSpecificColumns: T) {
        const now = moment();
        // ISO 8601 format with milliseconds in local timezone
        const timestamp = now.format('YYYY-MM-DDTHH:mm:ss.SSSZ');

        const event: MainTableEvent = {
            EventType: eventType,
            EventID: generateID(),
            SubjectID: this.state.SubjectID,
            ToolInstances: this.state.ToolInstances,
            CodeStateID: this.currentCodeStateID.toString(),
            Order: this.state.Order,
            // Assuming we update the spec to have timezone included
            ClientTimestamp: timestamp,
            ...eventSpecificColumns
        };

        // TODO: Should the server modify this to make order global...
        // or should events always be within session (I like the former)
        this.state.Order = (this.state.Order ?? 0) + 1;

        // Testing...
        // const fileCreateColumns = {
        //     CodeStateSection: "",
        //     EventInitiator: EventInitiator.USER_DIRECT_ACTION,
        // };
        // this.logEvent(EventType.FILE_CREATE, fileCreateColumns);
        // this.logEvent<ColumnsFileCreate>(EventType.FILE_CREATE, {
        //     CodeStateSection: "",
        //     EventInitiator: EventInitiator.USER_DIRECT_ACTION,
        // });

        const lastSentCodeStateID = this.currentCodeStateID;
        DefaultService.addEventsWithCodeStates({
            events: [event],
            code_states: this.codeStateHistory
        }).then((response: LogResult) => {
            console.log("Event logged successfully:", response);
            if (response?.success) {
                // Remove any code states that predate the current one
                // Keep the current one, since we'll still need it.
                while (true) {
                    const codeState = this.codeStateHistory[0];
                    if (!codeState) {
                        break;
                    }
                    const numericCSID = parseInt(codeState.TempCodeStateID);
                    if (numericCSID >= lastSentCodeStateID) {
                        break;
                    }
                    this.codeStateHistory.shift();
                }
            }
        });
        // DefaultService.addEventsWithCodeStates({
        //     events: [],
        //     code_states: [],
        // });
    }

    private lastSessionID: string | null = null;

    logSessionStart(sessionID?: string) {
        if (this.lastSessionID) {
            ErrorHandler.logError(`Session already started with ID: ${this.lastSessionID}`);
        }
        this.lastSessionID = sessionID || generateID();

        super.logSessionStart(this.lastSessionID);
    }

    logSessionEnd() {
        if (this.lastSessionID == null) {
            ErrorHandler.logError("Session not started");
            this.lastSessionID = generateID();
        }
        super.logSessionEnd(this.lastSessionID);
        this.lastSessionID = null;
    }
}