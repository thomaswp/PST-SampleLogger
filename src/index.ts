import { EventInitiator } from "./api";
import { EventLogger } from "./EventLogger";

console.log('Hello, world!');

const logger = new EventLogger({
    SubjectID: '123',
    ToolInstances: 'tool123',
    TempCodeStateID: 'code123',
    Order: 0,
    CourseID: 'course123',
    CourseSectionID: 'section123',
    TermID: 'term123',
    AssignmentID: 'assignment123',
    ProblemID: 'problem123',
    Attempt: 1,
    ExperimentalCondition: 'condition123',
    TeamID: 'team123',
});

logger.logProjectOpen('abc');

logger.logSessionStart();

logger.logSessionEnd();

logger.logFileCreate('test', EventInitiator.USER_DIRECT_ACTION);