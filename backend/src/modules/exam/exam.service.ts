import { createCrudService } from "../../common/crud";

export const examService = createCrudService("Exam");
export const examResultService = createCrudService("ExamResult");
export const examScheduleService = createCrudService("ExamSchedule");
