import { get } from "axios";
import { EventLogger } from "./EventLogger";
import { LogState } from "./LogState";
import { EditType, EventInitiator } from "./api";

import * as ace from 'ace-builds';

// Direct Ace to load extra modules (themes/modes) from unpkg CDN
ace.config.set(
  'basePath',
  'https://cdn.jsdelivr.net/npm/ace-builds@1.36.0/src-noconflict/'
);

// Now initialize your editor
const editor = ace.edit('editor-container');

// editor.container.style.height = "400px"
editor.setTheme('ace/theme/monokai')
editor.session.setMode('ace/mode/python')
editor.setOptions({
    fontSize: "12pt"
});

console.log('Application loaded!');

EventLogger.configure('http://127.0.0.1:8000/');

function getCode() {
    return editor.getValue();
}

const logger = new EventLogger({
    SubjectID: '', // Will be set using the update function
    ToolInstances: 'SimpleWebIDE-v0.1',
    Order: 0,
    Attempt: 0,
}, (state: Partial<LogState>) => {
    state.SubjectID = (<HTMLInputElement>document.getElementById("user_id")).value;
    state.ProblemID = (<HTMLInputElement>document.getElementById("problem_name")).value;
    const code = getCode();
    logger.updateSingleFileCodeState(code);
    localStorage.setItem("CodeState", code);
});

function incrementAttempt() {
    logger.updateState({ Attempt: (logger.getState().Attempt || 0) + 1 });
}

window.onload = () => {
    editor.setValue(localStorage.getItem("CodeState") || "", -1);

    logger.logSessionStart();

    document?.getElementById("submit")?.addEventListener('click', () => {
        incrementAttempt();
        let score = (<HTMLInputElement>document.getElementById("score-input")).value;
        let numericScore = parseInt(score);
        if (isNaN(numericScore)) {
            numericScore = 0;
        }
        logger.logSubmit(undefined, numericScore);
    });

    editor.on('change', (e) => {
        console.log("Ace editor edited:", e);

        const text = e.lines ? e.lines.join("\n") : undefined;
        const isInsertion = e.action === "insert";

        logger.logFileEdit(
            "default",
            isInsertion ? EditType.INSERT : EditType.DELETE,
            EventInitiator.USER_DIRECT_ACTION,
            e.start.row + ":" + e.start.column,
            isInsertion ? text : undefined,
            !isInsertion ? text : undefined,
        );
    });
};

window.onbeforeunload = () => {
    logger.logSessionEnd();
}