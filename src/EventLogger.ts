import { ErrorHandler } from "./ErrorHandler";
import { EventLoggerBase } from "./EventLoggerBase";
import { LogState } from "./LogState";
import { generateID } from "./Util";
import { MainTableEvent, EventType, DefaultService, OpenAPI, TempCodeStateEntry, LogResult, CodeStateSectionEntry } from "./api";
import * as PS2 from "./api";
import moment from 'moment';

export type AdditionalColumns = Parameters<typeof DefaultService.getAdditionalColumnTypesPlaceholderGet>[0];

export type CodeState = CodeStateSectionEntry[];

export type StateUpdater = (newState: Partial<LogState>) => void;

export class EventLogger extends EventLoggerBase {

    private state: LogState;

    private currentCodeStateID = 0;
    private codeStateHistory: TempCodeStateEntry[] = [];

    public readonly stateUpdater?: StateUpdater;

    public getState(): Readonly<LogState> {
        return this.state;
    }

    constructor(startState: LogState, stateUpdater?: StateUpdater) {
        super();
        this.state = startState;
        this.state.Order = this.state.Order || 0;
        this.stateUpdater = stateUpdater;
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
            temp_codestate_id: this.currentCodeStateID.toString(),
            sections: codestate,
        }
        this.codeStateHistory.push(nextCodeState);
    }

    public logEvent<T extends Partial<MainTableEvent>>(eventType: EventType, eventSpecificColumns: T): PS2.MainTableEvent {
        const now = moment();
        // ISO 8601 format with milliseconds in local timezone
        const timestamp = now.format('YYYY-MM-DDTHH:mm:ss.SSSZ');

        if (this.codeStateHistory.length === 0) {
            this.addEmptyCodeState();
        }

        if (this.stateUpdater) {
            this.stateUpdater(this.state);
        }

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

        this.state.Order = (this.state.Order ?? 0) + 1;

        // TODO: Batch this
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
                    const numericCSID = parseInt(codeState.temp_codestate_id);
                    if (numericCSID >= lastSentCodeStateID) {
                        break;
                    }
                    this.codeStateHistory.shift();
                }
            }
        });

        return event;
    }

    private addEmptyCodeState() {
        this.currentCodeStateID++;
        this.codeStateHistory.push(
            {temp_codestate_id: this.currentCodeStateID.toString(), sections: [], is_blank: true}
        );
    }

    private lastSessionID: string | null = null;

    logSessionStart(sessionID?: string): PS2.MainTableEvent {
        if (this.lastSessionID) {
            ErrorHandler.logError(`Session already started with ID: ${this.lastSessionID}`);
        }
        this.lastSessionID = sessionID || generateID();

        return super.logSessionStart(this.lastSessionID);
    }

    logSessionEnd(): PS2.MainTableEvent {
        if (this.lastSessionID == null) {
            ErrorHandler.logError("Session not started");
            this.lastSessionID = generateID();
        }
        const event = super.logSessionEnd(this.lastSessionID);
        this.lastSessionID = null;
        return event;
    }
}